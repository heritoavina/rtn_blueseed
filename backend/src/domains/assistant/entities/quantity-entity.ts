import type { OperationRow } from '../../report/entities/report-entity.js';

const MAX_ROWS = 100;

/** Règle choisie : un total par libellé et unité, tels quels (« sac » et « sacs » restent séparés). */
export function quantities(
  rows: Pick<OperationRow, 'label' | 'unit' | 'quantity' | 'amount'>[],
) {
  const totals = new Map<
    string,
    {
      label: string;
      unit: string;
      quantity: number;
      amount: number;
      count: number;
    }
  >();
  for (const { label, unit, quantity, amount } of rows) {
    if (quantity === null || quantity === undefined) continue;
    const key = JSON.stringify([label, unit ?? '']);
    const sum = totals.get(key) ?? {
      label,
      unit: unit ?? '',
      quantity: 0,
      amount: 0,
      count: 0,
    };
    sum.quantity = Math.round((sum.quantity + quantity) * 1000) / 1000;
    sum.amount += amount;
    sum.count += 1;
    totals.set(key, sum);
  }
  return [...totals.values()]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, MAX_ROWS);
}
