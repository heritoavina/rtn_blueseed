import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { concatMap } from 'rxjs';
import type { AuthenticatedRequest } from '../auth/decorators/current-request-decorator.js';
import { CategoryRepositoryPrisma } from '../category/category-repository-prisma.js';
import { dataBlocks } from './entities/data-block.js';
import { ToolTokenStore } from './tool-token-store.js';

/** Retient les chiffres renvoyés à chaque outil, pour la réponse à la même question. */
@Injectable()
export class ToolDataInterceptor implements NestInterceptor {
  constructor(
    private readonly tokens: ToolTokenStore,
    private readonly categories: CategoryRepositoryPrisma,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const { token } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    return next.handle().pipe(
      concatMap(async (result: unknown) => {
        const list = await this.categories.list();
        const names = new Map(list.map((c) => [c.id, c.name]));
        this.tokens.record(
          token,
          dataBlocks(context.getHandler().name, result, names),
        );
        return result;
      }),
    );
  }
}
