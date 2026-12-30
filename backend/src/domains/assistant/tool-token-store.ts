import { Injectable } from '@nestjs/common';
import { ClockService } from '../../services/clock-service.js';
import { TokenService } from '../../services/token-service.js';

const LIFETIME_MS = 5 * 60_000;

/** Jetons des outils de l'assistant : en mémoire (un seul serveur), lecture seule, 5 minutes. */
@Injectable()
export class ToolTokenStore {
  private readonly tokens = new Map<
    string,
    { userId: number; expiresAt: number }
  >();

  constructor(
    private readonly secrets: TokenService,
    private readonly clock: ClockService,
  ) {}

  issue(userId: number) {
    const now = this.clock.now();
    for (const [key, entry] of this.tokens) {
      if (entry.expiresAt <= now) this.tokens.delete(key);
    }
    const token = this.secrets.create();
    this.tokens.set(this.secrets.fingerprint(token), {
      userId,
      expiresAt: now + LIFETIME_MS,
    });
    return token;
  }

  userId(token: string) {
    const entry = this.tokens.get(this.secrets.fingerprint(token));
    return entry && entry.expiresAt > this.clock.now() ? entry.userId : null;
  }
}
