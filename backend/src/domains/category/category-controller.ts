import { Controller, Get } from '@nestjs/common';
import { ListCategoryUseCase } from './use-case/list-category.js';

@Controller('categories')
export class CategoryController {
  constructor(private readonly listCategory: ListCategoryUseCase) {}

  @Get()
  list() {
    return this.listCategory.exec();
  }
}
