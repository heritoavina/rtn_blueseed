import { Injectable } from '@nestjs/common';
import { db } from '../../services/prisma-service.js';

@Injectable()
export class SessionRepositoryPrisma {
  async create(id: string, userId: number, expiresAt: number) {
    await db.orm.public.Session.create({
      id,
      userId,
      expiresAt: BigInt(expiresAt),
    });
  }

  async find(id: string) {
    const row = await db.orm.public.Session.where({ id }).first();
    return row
      ? { userId: row.userId, expiresAt: Number(row.expiresAt) }
      : null;
  }

  async delete(id: string) {
    await db.orm.public.Session.where({ id }).deleteAll();
  }

  async deleteOthers(userId: number, keptId: string) {
    await db.orm.public.Session.where({ userId })
      .where((s) => s.id.neq(keptId))
      .deleteAll();
  }

  async deleteByUser(userId: number) {
    await db.orm.public.Session.where({ userId }).deleteAll();
  }
}
