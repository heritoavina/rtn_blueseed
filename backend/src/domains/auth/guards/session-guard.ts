import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { BusinessError } from '../../../common/errors/business-error.js';
import type { Role } from '../../user/entities/user-entity.js';
import { ALLOWS_TEMPORARY_PASSWORD } from '../decorators/allow-temporary-password-decorator.js';
import type { AuthenticatedRequest } from '../decorators/current-request-decorator.js';
import { IS_PUBLIC } from '../decorators/public-decorator.js';
import { ALLOWED_ROLES } from '../decorators/roles-decorator.js';
import { AuthenticateSessionUseCase } from '../use-case/authenticate-session.js';

export const SESSION_COOKIE = 'rtn_session';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authenticateSession: AuthenticateSessionUseCase,
  ) {}

  async canActivate(context: ExecutionContext) {
    const read = <T>(key: string) =>
      this.reflector.getAllAndOverride<T>(key, [
        context.getHandler(),
        context.getClass(),
      ]);
    if (read<boolean>(IS_PUBLIC)) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const cookie = new RegExp(`(?:^|; )${SESSION_COOKIE}=([^;]+)`);
    const token = cookie.exec(request.headers.cookie ?? '')?.[1];
    const user = token ? await this.authenticateSession.exec(token) : null;
    if (!user) throw new BusinessError('unauthenticated', 'Connectez-vous.');

    if (user.mustChangePassword && !read<boolean>(ALLOWS_TEMPORARY_PASSWORD)) {
      throw new BusinessError(
        'forbidden',
        'Changez d’abord votre mot de passe provisoire.',
      );
    }
    const roles = read<Role[]>(ALLOWED_ROLES);
    if (roles && !roles.includes(user.role)) {
      throw new BusinessError('forbidden', 'Action non autorisée.');
    }
    Object.assign(request, { user, token });
    return true;
  }
}
