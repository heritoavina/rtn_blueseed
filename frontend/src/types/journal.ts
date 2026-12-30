export type Direction = 'in' | 'out' | 'neutral';
export type JournalStatus = 'open' | 'validated' | 'locked';

export interface Category {
  id: string;
  name: string;
  /** Étiquette imposée ; null : à choisir à la saisie. */
  defaultDirection: Direction | null;
}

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

export interface Journal {
  date: string;
  status: JournalStatus;
  operations: Operation[];
  totals: { income: number; expense: number; balance: number };
  categoryTotals: Record<string, Totals>;
  /** « Vola dispo » : montants signés par rubrique, et leur somme. */
  cash: { lines: Record<string, number>; available: number };
}

export interface Totals {
  income: number;
  expense: number;
  neutral: number;
  balance: number;
  count: number;
}
