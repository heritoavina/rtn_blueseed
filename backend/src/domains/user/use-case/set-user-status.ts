import { Injectable } from '@nestjs/common';
import { SessionRepositoryPrisma } from '../../auth/session-repository-prisma.js';
import { BusinessError } from '../../../common/errors/business-error.js';
import { canManage, type Role } from '../entities/user-entity.js';
import { UserRepositoryPrisma } from '../user-repository-prisma.js';

/** Un compte est désactivé, jamais supprimé. */
@Injectable()
export class SetUserStatusUseCase {
  constructor(
    private readonly users: UserRepositoryPrisma,
    private readonly sessions: SessionRepositoryPrisma,
  ) {}

  async exec(actor: Role, id: number, isActive: unknown) {
    if (typeof isActive !== 'boolean')
      throw new BusinessError('invalid', 'État invalide.');
    const target = await this.users.findById(id);
    if (!target)
      throw new BusinessError('not-found', 'Ce compte n’existe pas.');
    if (!canManage(actor, target.role)) {
      throw new BusinessError(
        'forbidden',
        'Vous ne pouvez pas modifier ce compte.',
      );
    }
    await this.users.update(id, { isActive });
    if (!isActive) await this.sessions.deleteByUser(id);
  }
}
