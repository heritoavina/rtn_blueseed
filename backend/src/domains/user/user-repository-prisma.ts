import { Injectable } from '@nestjs/common';
import { db } from '../../services/prisma-service.js';
import type { User } from './entities/user-entity.js';

type Row = NonNullable<Awaited<ReturnType<typeof db.orm.public.User.first>>>;

const toEntity = (row: Row): User => ({
  ...(row as unknown as User),
  lockedUntil: row.lockedUntil === null ? null : Number(row.lockedUntil),
});

const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60_000;

@Injectable()
export class UserRepositoryPrisma {
  async findById(id: number) {
    const row = await db.orm.public.User.where({ id }).first();
    return row ? toEntity(row) : null;
  }

  async findByUsername(username: string) {
    const row = await db.orm.public.User.where({ username }).first();
    return row ? toEntity(row) : null;
  }

  async list() {
    const rows = await db.orm.public.User.orderBy((u) =>
      u.username.asc(),
    ).all();
    return rows.map(toEntity);
  }

  async create(
    user: Pick<
      User,
      'username' | 'passwordHash' | 'role' | 'mustChangePassword'
    >,
  ) {
    return toEntity(await db.orm.public.User.create(user));
  }

  /**
   * Compte un essai de mot de passe avant de le vérifier : des essais simultanés
   * passent un par un et ne dépassent jamais la limite. false : compte bloqué.
   */
  takePasswordAttempt(id: number, now: number) {
    return db.transaction(async (tx) => {
      const user = tx.orm.public.User.where({ id });
      const before = await user.first();
      if (!before) return false;
      // Écriture sans effet : verrouille la ligne jusqu'à la fin de la transaction.
      await user.updateAll({ username: before.username });
      const fresh = (await user.first())!;
      if (fresh.lockedUntil !== null && Number(fresh.lockedUntil) > now)
        return false;
      const attempts = fresh.failedAttempts + 1;
      await user.updateAll({
        failedAttempts: attempts % MAX_ATTEMPTS,
        lockedUntil: attempts >= MAX_ATTEMPTS ? BigInt(now + LOCK_MS) : null,
      });
      return true;
    });
  }

  async clearPasswordAttempts(id: number) {
    await db.orm.public.User.where({ id }).updateAll({
      failedAttempts: 0,
      lockedUntil: null,
    });
  }

  async update(
    id: number,
    { lockedUntil, ...fields }: Partial<Omit<User, 'id'>>,
  ) {
    await db.orm.public.User.where({ id }).updateAll({
      ...fields,
      ...(lockedUntil === undefined
        ? {}
        : { lockedUntil: lockedUntil === null ? null : BigInt(lockedUntil) }),
    });
  }
}
