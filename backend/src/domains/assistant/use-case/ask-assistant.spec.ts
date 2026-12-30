import { afterEach, vi } from 'vitest';
import { TokenService } from '../../../services/token-service.js';
import { ToolTokenStore } from '../tool-token-store.js';
import { AskAssistantUseCase } from './ask-assistant.js';

const user = { id: 7, role: 'agent' as const };
const setup = () => {
  const clock = { now: () => 0, today: () => '2026-12-30' };
  const tokens = new ToolTokenStore(new TokenService(), clock);
  return { tokens, ask: new AskAssistantUseCase(tokens, clock) };
};
const respond = (body: unknown, status = 200) =>
  vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));

describe('question à l’assistant', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('répond en simulation sans n8n', async () => {
    const { answer, sources } = await setup().ask.exec(
      { message: 'Bonjour' },
      user,
    );
    expect(answer).toContain('simulée');
    expect(sources).toEqual([]);
  });

  it('transmet à n8n le secret en en-tête et le jeton à part du message', async () => {
    vi.stubEnv('ASSISTANT_WEBHOOK_URL', 'http://n8n.test/webhook');
    vi.stubEnv('ASSISTANT_WEBHOOK_SECRET', 'secret-de-test');
    const fetch = respond({
      answer: 'Réponse',
      sources: [{ tool: 'days', period: null, count: 2 }, 'x'],
    });
    vi.stubGlobal('fetch', fetch);
    const { ask, tokens } = setup();
    const result = await ask.exec(
      { message: ' Combien ? ', history: [{ role: 'user', text: 'avant' }] },
      user,
    );
    expect(result).toEqual({
      answer: 'Réponse',
      sources: [{ tool: 'days', period: null, count: 2 }],
    });
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('http://n8n.test/webhook');
    expect(init.headers['X-Rtn-Secret']).toBe('secret-de-test');
    const sent = JSON.parse(init.body);
    expect(sent).toMatchObject({
      message: 'Combien ?',
      role: 'agent',
      today: '2026-12-30',
    });
    expect(tokens.userId(sent.toolToken)).toBe(7);
    expect(sent.message).not.toContain(sent.toolToken);
  });

  it('annonce clairement une panne', async () => {
    vi.stubEnv('ASSISTANT_WEBHOOK_URL', 'http://n8n.test/webhook');
    vi.stubEnv('ASSISTANT_WEBHOOK_SECRET', 's');
    for (const fetch of [
      vi.fn().mockRejectedValue(new Error('refusé')),
      respond({}, 500),
      respond({ autre: 1 }),
    ]) {
      vi.stubGlobal('fetch', fetch);
      await expect(
        setup().ask.exec({ message: 'a' }, user),
      ).rejects.toMatchObject({ code: 'unavailable' });
    }
  });

  it('refuse un message vide ou trop long, un historique trop long, et la 21e question', async () => {
    const { ask } = setup();
    const turn = { role: 'user', text: 'a' };
    for (const wrong of [
      {},
      { message: ' ' },
      { message: 'a'.repeat(1001) },
      { message: 'a', history: Array(21).fill(turn) },
      { message: 'a', history: [{ role: 'system', text: 'a' }] },
    ]) {
      await expect(ask.exec(wrong, user)).rejects.toMatchObject({
        code: 'invalid',
      });
    }
    for (let i = 0; i < 20; i++) await ask.exec({ message: 'a' }, user);
    await expect(ask.exec({ message: 'a' }, user)).rejects.toMatchObject({
      code: 'too-many',
    });
  });
});
