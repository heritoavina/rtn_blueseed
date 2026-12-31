import { TokenService } from '../../services/token-service.js';
import { ToolTokenStore } from './tool-token-store.js';

describe('jeton d’outil', () => {
  let now = 0;
  const store = new ToolTokenStore(new TokenService(), {
    now: () => now,
    today: () => '2026-12-30',
  });

  it('vaut 5 minutes, pour son seul utilisateur', () => {
    const token = store.issue(7);
    now = 5 * 60_000 - 1;
    expect(store.userId(token)).toBe(7);
    now = 5 * 60_000;
    expect(store.userId(token)).toBeNull();
    expect(store.userId('inconnu')).toBeNull();
  });

  it('garde les six dernières cartes', () => {
    const token = store.issue(7);
    for (let i = 1; i <= 8; i++) store.record(token, [{ title: `${i}` }]);
    expect(store.take(token).map((b) => b.title)).toEqual([
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
    ]);
  });
});
