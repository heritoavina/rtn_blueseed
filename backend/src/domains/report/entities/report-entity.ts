import { BusinessError } from '../../../common/errors/business-error.js';
import {
  checkDate,
  type Direction,
  type JournalStatus,
  type Operation,
} from '../../journal/entities/journal-entity.js';

export interface Period {
  from: string;
  to: string;
}

export interface Totals {
  income: number;
  expense: number;
  neutral: number;
  balance: number;
  count: number;
}

export type GroupBy = 'day' | 'week' | 'month' | 'category' | 'direction';
export type OperationRow = Operation & { date: string; createdBy: string };
export type DayRow = Totals & {
  date: string;
  status: JournalStatus;
  validatedAt: number | null;
  validatedBy: string | null;
};
export type OperationFilter = Period & {
  categoryId?: string;
  direction?: Direction;
  min?: number;
  max?: number;
  q?: string;
};

const MAX_DAYS = 400;

export function checkPeriod(from: unknown, to: unknown): Period {
  const period = {
    from: checkDate(String(from)),
    to: checkDate(String(to)),
  };
  const days = (Date.parse(period.to) - Date.parse(period.from)) / 86_400_000;
  if (days < 0 || days >= MAX_DAYS) {
    throw new BusinessError(
      'invalid',
      `Période invalide : du début vers la fin, ${MAX_DAYS} jours au plus.`,
    );
  }
  return period;
}

/** Seule règle de calcul : le neutre est affiché, jamais compté dans le solde. */
export function sumTotals(
  operations: Pick<Operation, 'amount' | 'direction'>[],
): Totals {
  const sum = { in: 0, out: 0, neutral: 0 };
  for (const o of operations) sum[o.direction] += o.amount;
  return {
    income: sum.in,
    expense: sum.out,
    neutral: sum.neutral,
    balance: sum.in - sum.out,
    count: operations.length,
  };
}

const monday = (date: string) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};

const KEYS: Record<GroupBy, (row: OperationRow) => string> = {
  day: (r) => r.date,
  week: (r) => monday(r.date),
  month: (r) => r.date.slice(0, 7),
  category: (r) => r.categoryId,
  direction: (r) => r.direction,
};

export function groupBy<T>(rows: T[], keyOf: (row: T) => string) {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const key = keyOf(row);
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return groups;
}

export function groupTotals(rows: OperationRow[], by: GroupBy) {
  return [...groupBy(rows, KEYS[by])]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, group]) => ({ key, ...sumTotals(group) }));
}

const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function matchesText(text: string, query: string) {
  return plain(text).includes(plain(query));
}
