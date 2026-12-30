import { Injectable } from '@nestjs/common';
import { db } from '../../services/prisma-service.js';
import type { Category } from './entities/category-entity.js';

@Injectable()
export class CategoryRepositoryPrisma {
  async list(): Promise<Category[]> {
    const rows = await db.orm.public.Category.orderBy((c) =>
      c.position.asc(),
    ).all();
    return rows.map(({ id, name, defaultDirection }) => ({
      id,
      name,
      defaultDirection: defaultDirection as Category['defaultDirection'],
    }));
  }

  async find(id: string): Promise<Category | null> {
    return (await this.list()).find((c) => c.id === id) ?? null;
  }
}
