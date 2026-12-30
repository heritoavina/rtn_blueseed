import { BusinessError } from '../../../common/errors/business-error.js';
import {
  categoryTotals,
  sumTotals,
} from '../../report/entities/report-entity.js';
import { cashSummary } from './cash-entity.js';

export const DIRECTIONS = ['in', 'out', 'neutral'] as const;

export type Direction = (typeof DIRECTIONS)[number];
export type JournalStatus = 'open' | 'validated' | 'locked';

export interface OperationInput {
  categoryId: string;
  label: string;
  amount: number;
  direction: Direction;
  note: string;
  quantity?: number | null;
  unit?: string | null;
}

export interface Operation extends OperationInput {
  id: number;
}

export interface JournalRecord {
  date: string;
  validatedAt: number | null;
  operations: Operation[];
}

export function journalStatus(
  record: JournalRecord,
  today: string,
): JournalStatus {
  if (record.validatedAt !== null) return 'validated';
  return record.date === today ? 'open' : 'locked';
}

export function computeTotals(operations: Operation[]) {
  const { income, expense, balance } = sumTotals(operations);
  return { income, expense, balance };
}

export function buildJournal(record: JournalRecord, today: string) {
  const totals = categoryTotals(record.operations);
  return {
    date: record.date,
    status: journalStatus(record, today),
    operations: record.operations,
    totals: computeTotals(record.operations),
    categoryTotals: totals,
    cash: cashSummary(totals),
  };
}

export type Journal = ReturnType<typeof buildJournal>;

export function checkDate(date: string): string {
  const valid =
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    new Date(`${date}T00:00:00Z`).toJSON()?.startsWith(date);
  if (!valid) throw new BusinessError('invalid', 'Date invalide.');
  return date;
}

export function checkOperation(raw: unknown): OperationInput {
  const input = (raw ?? {}) as Record<string, unknown>;
  const text = (value: unknown, max: number) =>
    typeof value === 'string' && value.trim().length <= max
      ? value.trim()
      : null;
  const label = text(input.label, 200);
  const note = text(input.note ?? '', 500);
  const unit = text(input.unit ?? '', 20);
  const quantity = input.quantity ?? null;

  if (typeof input.categoryId !== 'string' || !input.categoryId) {
    throw new BusinessError('invalid', 'Rubrique inconnue.');
  }
  if (!DIRECTIONS.includes(input.direction as Direction)) {
    throw new BusinessError('invalid', 'Étiquette inconnue.');
  }
  if (!label) {
    throw new BusinessError(
      'invalid',
      'Le libellé est obligatoire (200 caractères au plus).',
    );
  }
  if (note === null) {
    throw new BusinessError(
      'invalid',
      'Observation trop longue (500 caractères au plus).',
    );
  }
  if (unit === null) {
    throw new BusinessError(
      'invalid',
      'Unité trop longue (20 caractères au plus).',
    );
  }
  if (
    quantity !== null &&
    (typeof quantity !== 'number' || !(quantity > 0) || quantity > 1e9)
  ) {
    throw new BusinessError(
      'invalid',
      'La quantité doit être un nombre supérieur à zéro.',
    );
  }
  // Plafond : les totaux restent des entiers exacts en JavaScript.
  if (
    !Number.isInteger(input.amount) ||
    (input.amount as number) <= 0 ||
    (input.amount as number) > 1e12
  ) {
    throw new BusinessError(
      'invalid',
      'Le montant doit être un nombre entier d’Ariary supérieur à zéro.',
    );
  }
  return {
    categoryId: input.categoryId,
    direction: input.direction as Direction,
    amount: input.amount as number,
    label,
    note,
    quantity,
    unit: unit || null,
  };
}
