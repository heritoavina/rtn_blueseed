import { Injectable } from '@nestjs/common';
import { CategoryRepositoryPrisma } from '../../category/category-repository-prisma.js';
import { BusinessError } from '../../../common/errors/business-error.js';
import { ClockService } from '../../../services/clock-service.js';
import { checkOperation } from '../entities/journal-entity.js';
import { JournalRepositoryPrisma } from '../journal-repository-prisma.js';
import { JournalWrite } from './journal-write.js';

@Injectable()
export class SaveOperationUseCase {
  constructor(
    private readonly journals: JournalRepositoryPrisma,
    private readonly write: JournalWrite,
    private readonly categories: CategoryRepositoryPrisma,
    private readonly clock: ClockService,
  ) {}

  /** Sans `id` : ajoute une ligne. Avec `id` : la modifie. */
  async exec(date: string, raw: unknown, author: number, id?: number) {
    this.write.requireToday(date);
    const input = checkOperation(raw);
    const category = await this.categories.find(input.categoryId);
    if (!category) throw new BusinessError('invalid', 'Rubrique inconnue.');
    const fixed = category.defaultDirection;
    if (fixed && input.direction !== fixed) {
      throw new BusinessError(
        'invalid',
        `« ${category.name} » est toujours en ${fixed === 'in' ? 'entrée' : 'sortie'}.`,
      );
    }
    const result =
      id === undefined
        ? await this.journals.addOperation(date, input, author)
        : await this.journals.updateOperation(date, id, input, {
            id: author,
            at: this.clock.now(),
          });
    return this.write.done(result, date);
  }
}
