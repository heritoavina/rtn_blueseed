import { Module } from '@nestjs/common';
import { CategoryController } from './category-controller.js';
import { CategoryRepositoryPrisma } from './category-repository-prisma.js';
import { ListCategoryUseCase } from './use-case/list-category.js';

@Module({
  controllers: [CategoryController],
  providers: [CategoryRepositoryPrisma, ListCategoryUseCase],
})
export class CategoryModule {}
