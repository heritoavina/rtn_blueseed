import type { JournalStatus, Operation, Totals } from './journal';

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
