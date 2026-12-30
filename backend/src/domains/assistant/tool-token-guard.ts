import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { BusinessError } from '../../common/errors/business-error.js';
import type { AuthenticatedRequest } from '../auth/decorators/current-request-decorator.js';
import { UserRepositoryPrisma } from '../user/user-repository-prisma.js';
import { ToolTokenStore } from './tool-token-store.js';

/** Remplace la session pour les outils : le contrôleur est @Public() ET gardé par ceci. */
@Injectable()
export class ToolTokenGuard implements CanActivate {
  constructor(
    private readonly tokens: ToolTokenStore,
    private readonly users: UserRepositoryPrisma,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = /^Bearer (\S+)$/.exec(
      request.headers.authorization ?? '',
    )?.[1];
    const userId = token ? this.tokens.userId(token) : null;
    const user = userId === null ? null : await this.users.findById(userId);
    if (!user?.isActive) {
      throw new BusinessError(
        'unauthenticated',
        'Jeton d’outil absent ou expiré.',
      );
    }
    Object.assign(request, { user, token });
    return true;
  }
}
