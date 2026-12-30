import type { JournalStatus, Operation, OperationInput, Totals } from './journal';

export type OperationRow = Operation & { date: string; createdBy: string };
export type DayRow = Totals & {
  date: string;
  status: JournalStatus;
  validatedBy: string | null;
};

export interface Dashboard {
  totals: Totals;
  previousTotals: Totals;
  venteTsena: { total: number; previous: number };
  series: DayRow[];
  lastIncome: OperationRow[];
  lastExpense: OperationRow[];
}

export interface Comparison {
  days: { date: string; totals: Totals; categoryTotals: Record<string, Totals> }[];
}

export type SummaryGroup = 'category' | 'month';

export interface Summary {
  rows: (Totals & { key: string })[];
  totals: Totals;
}

/** Une ligne modifiée ou supprimée : avant, après, par qui et quand. */
export interface ChangeRow {
  id: number;
  date: string;
  at: number;
  author: string;
  action: 'update' | 'delete';
  before: OperationInput;
  after: OperationInput | null;
}
