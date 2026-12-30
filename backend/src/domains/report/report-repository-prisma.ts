import { Injectable } from '@nestjs/common';
import { db } from '../../services/prisma-service.js';
import {
  journalStatus,
  type Direction,
} from '../journal/entities/journal-entity.js';
import {
  groupBy,
  matchesText,
  sumTotals,
  type ChangeRow,
  type DayRow,
  type OperationFilter,
  type OperationRow,
  type Period,
} from './entities/report-entity.js';

@Injectable()
export class ReportRepositoryPrisma {
  async operations(filter: OperationFilter): Promise<OperationRow[]> {
    const { from, to, categoryId, direction, min, max, q } = filter;
    const rows = await db.orm.public.Operation.where((o) =>
      o.journalDate.gte(from),
    )
      .where((o) => o.journalDate.lte(to))
      .orderBy([(o) => o.journalDate.asc(), (o) => o.id.asc()])
      .all();
    const names = await this.usernames();
    // shortcut: filtres en mémoire (au plus 400 jours d'un seul cahier) ; en SQL si la lenteur se voit.
    return rows
      .map((r) => ({
        id: r.id,
        date: r.journalDate,
        categoryId: r.categoryId,
        label: r.label,
        amount: Number(r.amount),
        direction: r.direction as Direction,
        note: r.note,
        quantity: r.quantity,
        unit: r.unit,
        createdBy: names.get(r.createdBy) ?? 'inconnu',
      }))
      .filter(
        (r) =>
          (categoryId === undefined || r.categoryId === categoryId) &&
          (direction === undefined || r.direction === direction) &&
          (min === undefined || r.amount >= min) &&
          (max === undefined || r.amount <= max) &&
          (!q || matchesText(`${r.label} ${r.note}`, q)),
      );
  }

  async days({ from, to }: Period, today: string): Promise<DayRow[]> {
    const journals = await db.orm.public.Journal.where((j) => j.date.gte(from))
      .where((j) => j.date.lte(to))
      .orderBy((j) => j.date.asc())
      .all();
    const byDate = groupBy(await this.operations({ from, to }), (o) => o.date);
    const names = await this.usernames();
    return journals.map((j) => {
      const validatedAt = j.validatedAt === null ? null : Number(j.validatedAt);
      return {
        date: j.date,
        status: journalStatus(
          { date: j.date, validatedAt, operations: [] },
          today,
        ),
        validatedAt,
        validatedBy:
          j.validatedBy === null
            ? null
            : (names.get(j.validatedBy) ?? 'inconnu'),
        ...sumTotals(byDate.get(j.date) ?? []),
      };
    });
  }

  /** Première journée du cahier, ou null s'il est vide. */
  async firstDate() {
    const first = await db.orm.public.Journal.orderBy((j) =>
      j.date.asc(),
    ).first();
    return first?.date ?? null;
  }

  /** Du plus récent au plus ancien. */
  async changes({ from, to }: Period): Promise<ChangeRow[]> {
    const rows = await db.orm.public.OperationHistory.where((h) =>
      h.journalDate.gte(from),
    )
      .where((h) => h.journalDate.lte(to))
      .orderBy((h) => h.id.desc())
      .all();
    const names = await this.usernames();
    return rows.map((r) => ({
      id: r.id,
      date: r.journalDate,
      at: Number(r.changedAt),
      author: names.get(r.changedBy) ?? 'inconnu',
      action: r.action as ChangeRow['action'],
      before: r.before as unknown as ChangeRow['before'],
      after: r.after as unknown as ChangeRow['after'],
    }));
  }

  private async usernames() {
    const users = await db.orm.public.User.where((u) => u.id.gt(0)).all();
    return new Map(users.map((u) => [u.id, u.username]));
  }
}
