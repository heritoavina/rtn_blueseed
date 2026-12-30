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
});
