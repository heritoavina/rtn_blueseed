import { Injectable } from '@nestjs/common';
import { BusinessError } from '../../../common/errors/business-error.js';
import { ClockService } from '../../../services/clock-service.js';
import { TokenService } from '../../../services/token-service.js';
import { SessionRepositoryPrisma } from '../session-repository-prisma.js';
import { HashService } from '../../../services/hash-service.js';
import type { User } from '../../user/entities/user-entity.js';
import { UserRepositoryPrisma } from '../../user/user-repository-prisma.js';

@Injectable()
export class ChangePasswordUseCase {
  constructor(
    private readonly users: UserRepositoryPrisma,
    private readonly hashes: HashService,
    private readonly sessions: SessionRepositoryPrisma,
    private readonly tokens: TokenService,
    private readonly clock: ClockService,
  ) {}

  async exec(
    user: User,
    token: string,
    oldPassword: unknown,
    newPassword: unknown,
  ) {
    if (!(await this.users.takePasswordAttempt(user.id, this.clock.now()))) {
      throw new BusinessError(
        'forbidden',
        'Trop d’essais. Réessayez plus tard.',
      );
    }
    if (
      typeof oldPassword !== 'string' ||
      !(await this.hashes.verify(oldPassword, user.passwordHash))
    ) {
      throw new BusinessError(
        'invalid',
        'L’ancien mot de passe est incorrect.',
      );
    }
    await this.users.clearPasswordAttempts(user.id);
    if (
      typeof newPassword !== 'string' ||
      newPassword.length < 8 ||
      newPassword.length > 200 ||
      newPassword === oldPassword
    ) {
      throw new BusinessError(
        'invalid',
        'Le nouveau mot de passe doit être différent et avoir au moins 8 caractères.',
      );
    }
    await this.users.update(user.id, {
      passwordHash: await this.hashes.hash(newPassword),
      mustChangePassword: false,
    });
    await this.sessions.deleteOthers(user.id, this.tokens.fingerprint(token));
  }
}
