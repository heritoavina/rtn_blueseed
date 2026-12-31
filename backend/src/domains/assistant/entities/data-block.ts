import type { Totals } from '../../report/entities/report-entity.js';

/** Chiffres d'un outil, montrés tels quels à côté de la réponse : jamais recopiés par le modèle. */
export interface DataBlock {
  title: string;
  totals: Totals;
  rows: (Totals & { label: string })[];
}

const MAX_ROWS = 100;

const totalsOf = ({
  income,
  expense,
  neutral,
  balance,
  count,
}: Totals): Totals => ({
  income,
  expense,
  neutral,
  balance,
  count,
});

type Grouped = { totals: Totals; rows?: (Totals & { key: string })[] };

export function dataBlocks(
  tool: string,
  result: unknown,
  names: Map<string, string>,
): DataBlock[] {
  const block = (title: string, { totals, rows = [] }: Grouped): DataBlock => ({
    title,
    totals: totalsOf(totals),
    rows: rows.slice(0, MAX_ROWS).map((row) => ({
      label: names.get(row.key) ?? row.key,
      ...totalsOf(row),
    })),
  });
  if (tool === 'summary') return [block('Totaux', result as Grouped)];
  if (tool === 'operations')
    return [block('Totaux des lignes', { totals: (result as Grouped).totals })];
  if (tool === 'compare') {
    const { a, b } = result as Record<
      'a' | 'b',
      Grouped & { period: { from: string; to: string } }
    >;
    return [a, b].map((side) =>
      block(`Du ${side.period.from} au ${side.period.to}`, side),
    );
  }
  if (tool === 'day') {
    const { date, day } = result as { date: string; day: Totals | null };
    return day ? [block(`Journée ${date}`, { totals: day })] : [];
  }
  return [];
}
