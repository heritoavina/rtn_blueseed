import { Injectable } from '@nestjs/common';
import { CategoryRepositoryPrisma } from '../category-repository-prisma.js';

@Injectable()
export class ListCategoryUseCase {
  constructor(private readonly categories: CategoryRepositoryPrisma) {}

  exec() {
    return this.categories.list();
  }
}
