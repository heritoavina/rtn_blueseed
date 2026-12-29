import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { User } from '../../user/entities/user-entity.js';

export type AuthenticatedRequest = Request & { user: User; token: string };

export const CurrentRequest = createParamDecorator(
  (_: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest(),
);
