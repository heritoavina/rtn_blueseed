import { Injectable } from '@nestjs/common';
import { BusinessError } from '../../../common/errors/business-error.js';
import { ClockService } from '../../../services/clock-service.js';
import type { User } from '../../user/entities/user-entity.js';
import { ToolTokenStore } from '../tool-token-store.js';

const PER_MINUTE = 20;
const TIMEOUT_MS = 60_000;

interface Turn {
  role: 'user' | 'assistant';
  text: string;
}
export interface Source {
  tool: string;
  period: string | null;
  count: number;
}

const invalid = (message: string): never => {
  throw new BusinessError('invalid', message);
};
const down = (): never => {
  throw new BusinessError(
    'unavailable',
    'L’assistant ne répond pas. Réessayez dans un instant.',
  );
};

function check(raw: unknown) {
  const { message, history = [] } = (raw ?? {}) as {
    message?: unknown;
    history?: unknown;
  };
  const text = typeof message === 'string' ? message.trim() : '';
  if (!text || text.length > 1000)
    invalid('Question obligatoire, 1000 caractères au plus.');
  const turns = Array.isArray(history)
    ? (history as Partial<Turn>[])
    : invalid('Historique invalide.');
  const valid = (t: Partial<Turn>) =>
    (t?.role === 'user' || t?.role === 'assistant') &&
    typeof t.text === 'string' &&
    t.text.length <= 8000;
  if (turns.length > 20 || !turns.every(valid)) invalid('Historique invalide.');
  return {
    message: text,
    history: (turns as Turn[]).map(({ role, text }) => ({ role, text })),
  };
}

const isSource = (s: unknown): s is Source => {
  const source = s as Source;
  return (
    typeof source?.tool === 'string' &&
    (source.period === null || typeof source.period === 'string') &&
    typeof source.count === 'number'
  );
};

@Injectable()
export class AskAssistantUseCase {
  private readonly asked = new Map<number, number[]>();

  constructor(
    private readonly tokens: ToolTokenStore,
    private readonly clock: ClockService,
  ) {}

  async exec(raw: unknown, user: Pick<User, 'id' | 'role'>) {
    const question = check(raw);
    this.count(user.id);

    const url = process.env['ASSISTANT_WEBHOOK_URL'];
    if (!url) {
      return {
        answer:
          'Réponse simulée : l’assistant n’est pas encore relié à Claude. Aucune donnée n’a été envoyée.',
        sources: [] as Source[],
      };
    }
    const secret = process.env['ASSISTANT_WEBHOOK_SECRET'];
    if (!secret) return down();

    const toolToken = this.tokens.issue(user.id);
    let body: { answer?: unknown; sources?: unknown };
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Rtn-Secret': secret },
        // Le jeton voyage à part : il ne doit jamais entrer dans le texte donné au modèle.
        body: JSON.stringify({
          ...question,
          role: user.role,
          today: this.clock.today(),
          toolToken,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) return down();
      body = (await response.json()) as typeof body;
    } catch {
      return down();
    }
    if (typeof body?.answer !== 'string') return down();
    const data = this.tokens.take(toolToken);
    return {
      answer: body.answer,
      sources: Array.isArray(body.sources) ? body.sources.filter(isSource) : [],
      ...(data.length ? { data } : {}),
    };
  }

  private count(userId: number) {
    const now = this.clock.now();
    const recent = (this.asked.get(userId) ?? []).filter(
      (t) => t > now - 60_000,
    );
    if (recent.length >= PER_MINUTE) {
      throw new BusinessError(
        'too-many',
        'Trop de questions. Attendez une minute.',
      );
    }
    this.asked.set(userId, [...recent, now]);
  }
}
