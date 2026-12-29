import { Injectable } from '@nestjs/common';
import { BusinessError } from '../../../common/errors/business-error.js';
import { ClockService } from '../../../services/clock-service.js';
import { HashService } from '../../../services/hash-service.js';
import { TokenService } from '../../../services/token-service.js';
import { toProfile } from '../../user/entities/user-entity.js';
import { UserRepositoryPrisma } from '../../user/user-repository-prisma.js';
import { SessionRepositoryPrisma } from '../session-repository-prisma.js';

export const SESSION_MS = 12 * 3_600_000;

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly users: UserRepositoryPrisma,
    private readonly sessions: SessionRepositoryPrisma,
    private readonly hashes: HashService,
    private readonly tokens: TokenService,
    private readonly clock: ClockService,
  ) {}

  async exec(username: unknown, password: unknown) {
    const refusal = new BusinessError(
      'unauthenticated',
      'Identifiant ou mot de passe incorrect.',
    );
    if (typeof username !== 'string' || typeof password !== 'string')
      throw refusal;

    const user = await this.users.findByUsername(username);
    if (!user || !user.isActive) {
      await this.hashes.hash(password); // même durée qu'un compte existant
      throw refusal;
    }
    const now = this.clock.now();
    if (!(await this.users.takePasswordAttempt(user.id, now))) {
      throw new BusinessError(
        'unauthenticated',
        'Compte bloqué temporairement. Réessayez plus tard.',
      );
    }
    if (!(await this.hashes.verify(password, user.passwordHash))) throw refusal;
    await this.users.clearPasswordAttempts(user.id);

    const token = this.tokens.create();
    await this.sessions.create(
      this.tokens.fingerprint(token),
      user.id,
      now + SESSION_MS,
    );
    return { token, profile: toProfile(user) };
  }
}
