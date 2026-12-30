import { Injectable } from '@nestjs/common';
import { db } from '../../services/prisma-service.js';
import type {
  JournalRecord,
  Operation,
  OperationInput,
} from './entities/journal-entity.js';

/** « closed » : journée absente ou validée. « missing » : ligne introuvable. */
export type WriteResult = 'ok' | 'closed' | 'missing';

/** Qui écrit, et quand. */
export interface Author {
  id: number;
  at: number;
}

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export type Snapshot = Required<OperationInput>;

const snapshot = (row: {
  categoryId: string;
  label: string;
  amount: bigint | number;
  direction: string;
  note: string;
  quantity?: number | null;
  unit?: string | null;
}): Snapshot => ({
  categoryId: row.categoryId,
  label: row.label,
  amount: Number(row.amount),
  direction: row.direction as Snapshot['direction'],
  note: row.note,
  quantity: row.quantity ?? null,
  unit: row.unit ?? null,
});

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

  updateOperation(
    date: string,
    id: number,
    input: OperationInput,
    author: Author,
  ) {
    return this.ifOpen(date, async (tx) => {
      const line = tx.orm.public.Operation.where({ id, journalDate: date });
      const row = await line.first();
      if (!row) return 'missing';
      const before = snapshot(row);
      const after = snapshot(input);
      // Rien n'a changé : pas de trace.
      if (JSON.stringify(before) === JSON.stringify(after)) return 'ok';
      await line.updateAll({ ...input, amount: BigInt(input.amount) });
      await this.trace(tx, date, id, author, before, after);
      return 'ok';
    });
  }

  deleteOperation(date: string, id: number, author: Author) {
    return this.ifOpen(date, async (tx) => {
      const line = tx.orm.public.Operation.where({ id, journalDate: date });
      const row = await line.first();
      if (!row) return 'missing';
      await line.deleteAll();
      await this.trace(tx, date, id, author, snapshot(row), null);
      return 'ok';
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

  /** Même transaction que le changement : l'un n'existe pas sans l'autre. */
  private async trace(
    tx: Transaction,
    journalDate: string,
    operationId: number,
    author: Author,
    before: Snapshot,
    after: Snapshot | null,
  ) {
    await tx.orm.public.OperationHistory.create({
      operationId,
      journalDate,
      action: after ? 'update' : 'delete',
      before: { ...before },
      after: after && { ...after },
      changedBy: author.id,
      changedAt: BigInt(author.at),
    });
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
