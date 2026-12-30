import { Injectable } from '@nestjs/common';
import { SessionRepositoryPrisma } from '../../auth/session-repository-prisma.js';
import { BusinessError } from '../../../common/errors/business-error.js';
import { HashService } from '../../../services/hash-service.js';
import { TokenService } from '../../../services/token-service.js';
import { canManage, type Role } from '../entities/user-entity.js';
import { UserRepositoryPrisma } from '../user-repository-prisma.js';

/** Mot de passe oublié : un provisoire remplace l'ancien, lève le blocage et ferme les sessions. */
@Injectable()
export class ResetUserPasswordUseCase {
  constructor(
    private readonly users: UserRepositoryPrisma,
    private readonly sessions: SessionRepositoryPrisma,
    private readonly hashes: HashService,
    private readonly tokens: TokenService,
  ) {}

  /** Le mot de passe provisoire n'est renvoyé qu'une fois. */
  async exec(actor: Role, id: number) {
    const target = await this.users.findById(id);
    if (!target)
      throw new BusinessError('not-found', 'Ce compte n’existe pas.');
    if (!canManage(actor, target.role)) {
      throw new BusinessError(
        'forbidden',
        'Vous ne pouvez pas modifier ce compte.',
      );
    }
    const temporaryPassword = this.tokens.temporaryPassword();
    await this.users.update(id, {
      passwordHash: await this.hashes.hash(temporaryPassword),
      mustChangePassword: true,
      failedAttempts: 0,
      lockedUntil: null,
    });
    await this.sessions.deleteByUser(id);
    return { username: target.username, temporaryPassword };
  }
}
