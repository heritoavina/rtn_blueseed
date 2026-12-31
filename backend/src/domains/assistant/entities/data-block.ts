import type { JournalStatus } from '../../journal/entities/journal-entity.js';
import type { ChangeRow, Totals } from '../../report/entities/report-entity.js';
import type { Anomaly } from './anomaly-entity.js';

/** Un point à regarder, avec la page qui permet de le voir. */
export interface Check {
  level: 'warn' | 'bad';
  title: string;
  detail: string;
  to: string;
}
type Row = Totals & { label: string };

/** Chiffres d'un outil, montrés tels quels à côté de la réponse : jamais recopiés par le modèle. */
export interface DataBlock {
  title: string;
  /** Sans `kind` : totaux et tableau. */
  kind?:
    'day' | 'categories' | 'compare' | 'checks' | 'forecast' | 'quantities';
  totals?: Totals;
  rows?: Row[];
  date?: string;
  /** `null` : aucune journée enregistrée à cette date. */
  status?: JournalStatus | null;
  /** Évolution en % ; `null` quand la base de comparaison est nulle. */
  change?: Partial<Record<'income' | 'expense' | 'balance', number | null>>;
  previous?: Totals;
  checks?: Check[];
  forecast?: {
    label: string;
    value: number;
    min: number | null;
    max: number | null;
    basedOn: number;
  }[];
  quantities?: {
    label: string;
    unit: string;
    quantity: number;
    amount: number;
  }[];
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
type Period = { period: { from: string; to: string } };

const short = (date: string) => date.split('-').reverse().join('/');

const percent = (now: number, before: number) =>
  before === 0 ? null : Math.round(((now - before) / Math.abs(before)) * 100);

export const changeBetween = (now: Totals, before: Totals) => ({
  income: percent(now.income, before.income),
  expense: percent(now.expense, before.expense),
  balance: percent(now.balance, before.balance),
});

const rowsOf = (rows: Grouped['rows'] = [], names: Map<string, string>) =>
  rows.slice(0, MAX_ROWS).map((row) => ({
    label: names.get(row.key) ?? row.key,
    ...totalsOf(row),
  }));

export function dayBlock(
  date: string,
  day: (Totals & { status: JournalStatus }) | null,
): DataBlock {
  return {
    kind: 'day',
    title: `Journée du ${short(date)}`,
    date,
    status: day?.status ?? null,
    ...(day ? { totals: totalsOf(day) } : {}),
  };
}

export const anomalyCheck = (a: Anomaly): Check => ({
  level: 'warn',
  title: {
    duplicate: 'Lignes en double',
    'unusual-amount': 'Montant inhabituel',
    'unvalidated-day': 'Journée non validée',
    'missing-day': 'Journée absente',
  }[a.type],
  detail: `${short(a.date)} : ${a.detail}`,
  to: `/journal/${a.date}`,
});

const ariary = (n: number) => `${n.toLocaleString('fr-FR')} Ar`;

const clock = new Intl.DateTimeFormat('fr-FR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Indian/Antananarivo',
});

export const changeCheck = (c: ChangeRow): Check => ({
  level: c.action === 'delete' ? 'bad' : 'warn',
  title: c.action === 'delete' ? 'Ligne supprimée' : 'Ligne modifiée',
  detail: `${c.before.label}, ${ariary(c.before.amount)}${
    c.after ? ` devenu ${c.after.label}, ${ariary(c.after.amount)}` : ''
  } : par ${c.author} à ${clock.format(c.at)}.`,
  to: '/history/changes',
});

export const checksBlock = (checks: Check[]): DataBlock => ({
  kind: 'checks',
  title: 'À vérifier',
  checks: checks.slice(0, MAX_ROWS),
});

type Spread = { median: number; min: number; max: number } | null;

export function dataBlocks(
  tool: string,
  result: unknown,
  names: Map<string, string>,
): DataBlock[] {
  if (tool === 'summary') {
    const { totals, rows } = result as Grouped;
    return [
      { title: 'Totaux', totals: totalsOf(totals), rows: rowsOf(rows, names) },
    ];
  }
  if (tool === 'operations') {
    const { totals } = result as Grouped;
    return [{ title: 'Totaux des lignes', totals: totalsOf(totals), rows: [] }];
  }
  if (tool === 'compare') {
    const { a, b } = result as Record<'a' | 'b', Grouped & Period>;
    // La période la plus récente se lit par rapport à l'autre, quel que soit l'ordre demandé.
    const [before, now] = a.period.from <= b.period.from ? [a, b] : [b, a];
    const label = ({ period }: Period) =>
      `${short(period.from)} au ${short(period.to)}`;
    return [
      {
        kind: 'compare',
        title: `Du ${label(now)}, contre ${label(before)}`,
        totals: totalsOf(now.totals),
        previous: totalsOf(before.totals),
        change: changeBetween(now.totals, before.totals),
        rows: rowsOf(now.rows, names),
      },
    ];
  }
  if (tool === 'day') {
    const { date, day } = result as {
      date: string;
      day: (Totals & { status: JournalStatus }) | null;
    };
    return [dayBlock(date, day)];
  }
  if (tool === 'findAnomalies') {
    const found = result as Anomaly[];
    return found.length ? [checksBlock(found.map(anomalyCheck))] : [];
  }
  if (tool === 'changes') {
    const found = result as ChangeRow[];
    return found.length ? [checksBlock(found.map(changeCheck))] : [];
  }
  if (tool === 'forecast') {
    const r = result as {
      date?: string;
      from?: string;
      to?: string;
      basedOn?: string[];
      days?: unknown[];
      income: Spread | number;
      expense: Spread | number;
    };
    const line = (label: string, v: Spread | number) =>
      v === null
        ? []
        : [
            typeof v === 'number'
              ? { label, value: v, min: null, max: null }
              : { label, value: v.median, min: v.min, max: v.max },
          ];
    const basedOn = r.basedOn?.length ?? r.days?.length ?? 0;
    const forecast = [
      ...line('Entrées attendues', r.income),
      ...line('Dépenses attendues', r.expense),
    ].map((f) => ({ ...f, basedOn }));
    const title = r.date
      ? `Estimation du ${short(r.date)}`
      : `Estimation du ${short(r.from!)} au ${short(r.to!)}`;
    return forecast.length ? [{ kind: 'forecast', title, forecast }] : [];
  }
  if (tool === 'quantities') {
    const { rows } = result as { rows: NonNullable<DataBlock['quantities']> };
    return rows.length
      ? [
          {
            kind: 'quantities',
            title: 'Quantités',
            quantities: rows.map(({ label, unit, quantity, amount }) => ({
              label,
              unit,
              quantity,
              amount,
            })),
          },
        ]
      : [];
  }
  return [];
}
