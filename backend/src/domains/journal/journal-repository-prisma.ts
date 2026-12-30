import { Injectable } from '@nestjs/common';
import { db } from '../../services/prisma-service.js';
import type {
  JournalRecord,
  Operation,
  OperationInput,
} from './entities/journal-entity.js';

/** « closed » : journée absente ou validée. « missing » : ligne introuvable. */
export type WriteResult = 'ok' | 'closed' | 'missing';

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

@Injectable()
export class JournalRepositoryPrisma {
  async find(date: string): Promise<JournalRecord | null> {
    const journal = await db.orm.public.Journal.where({ date }).first();
    if (!journal) return null;
    const rows = await db.orm.public.Operation.where({ journalDate: date })
      .orderBy((o) => o.id.asc())
      .all();
    return {
      date,
      validatedAt:
        journal.validatedAt === null ? null : Number(journal.validatedAt),
      operations: rows.map(
        ({ id, categoryId, label, amount, direction, note, quantity, unit }) =>
          ({
            id,
            categoryId,
            label,
            amount: Number(amount),
            direction,
            note,
            quantity,
            unit,
          }) as Operation,
      ),
    };
  }

  async create(date: string) {
    await db.orm.public.Journal.create({ date });
  }

  addOperation(date: string, input: OperationInput, author: number) {
    return this.ifOpen(date, async (tx) => {
      await tx.orm.public.Operation.create({
        ...input,
        amount: BigInt(input.amount),
        journalDate: date,
        createdBy: author,
      });
      return 'ok';
    });
  }

  updateOperation(date: string, id: number, input: OperationInput) {
    return this.ifOpen(date, async (tx) => {
      const rows = await tx.orm.public.Operation.where({
        id,
        journalDate: date,
      }).updateAll({
        ...input,
        amount: BigInt(input.amount),
      });
      return rows.length ? 'ok' : 'missing';
    });
  }

  deleteOperation(date: string, id: number) {
    return this.ifOpen(date, async (tx) => {
      const rows = await tx.orm.public.Operation.where({
        id,
        journalDate: date,
      }).deleteAll();
      return rows.length ? 'ok' : 'missing';
    });
  }

  async validate(date: string, author: number, at: number) {
    const rows = await db.orm.public.Journal.where({
      date,
      validatedAt: null,
    }).updateAll({
      validatedAt: BigInt(at),
      validatedBy: author,
    });
    return rows.length > 0;
  }

  // La mise à jour verrouille la ligne du journal : une validation simultanée attend,
  // et une écriture arrivée après la validation est refusée.
  private ifOpen(
    date: string,
    action: (tx: Transaction) => Promise<WriteResult>,
  ) {
    return db.transaction(async (tx) => {
      const open = await tx.orm.public.Journal.where({
        date,
        validatedAt: null,
      }).updateAll({
        version: Math.floor(Math.random() * 1e9),
      });
      return open.length ? action(tx) : ('closed' as const);
    });
  }
}
