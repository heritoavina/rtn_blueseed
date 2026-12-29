import { Injectable } from '@nestjs/common';
import { BusinessError } from '../../../common/errors/business-error.js';
import { HashService } from '../../../services/hash-service.js';
import { TokenService } from '../../../services/token-service.js';
import { canManage, ROLES, type Role } from '../entities/user-entity.js';
import { UserRepositoryPrisma } from '../user-repository-prisma.js';

@Injectable()
export class CreateUserUseCase {
  constructor(
    private readonly users: UserRepositoryPrisma,
    private readonly hashes: HashService,
    private readonly tokens: TokenService,
  ) {}

  /** Le mot de passe provisoire n'est renvoyé qu'une fois, à la création. */
  async exec(actor: Role, username: unknown, role: unknown) {
    if (!ROLES.includes(role as Role) || !canManage(actor, role as Role)) {
      throw new BusinessError(
        'forbidden',
        'Vous ne pouvez pas créer ce type de compte.',
      );
    }
    if (typeof username !== 'string' || !/^[a-z0-9._-]{3,50}$/.test(username)) {
      throw new BusinessError(
        'invalid',
        'Identifiant : 3 à 50 caractères (minuscules, chiffres, . _ -).',
      );
    }
    if (await this.users.findByUsername(username)) {
      throw new BusinessError('conflict', 'Cet identifiant existe déjà.');
    }
    const temporaryPassword = this.tokens.temporaryPassword();
    const user = await this.users
      .create({
        username,
        role: role as Role,
        passwordHash: await this.hashes.hash(temporaryPassword),
        mustChangePassword: true,
      })
      .catch(async (error) => {
        if (!(await this.users.findByUsername(username))) throw error;
        throw new BusinessError('conflict', 'Cet identifiant existe déjà.');
      });
    return { id: user.id, username, role: user.role, temporaryPassword };
  }
}
