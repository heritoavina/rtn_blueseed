import type {
  DayRow,
  OperationRow,
  Period,
} from '../../report/entities/report-entity.js';

export interface Anomaly {
  type: 'duplicate' | 'unusual-amount' | 'unvalidated-day' | 'missing-day';
  date: string;
  operationIds: number[];
  detail: string;
}

// Seuils proposés, à confirmer (docs/plans/b-assistant.md).
const FACTOR = 3;
const MIN_VALUES = 10;

const weekday = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  timeZone: 'UTC',
});
export const weekdayOf = (date: string) =>
  weekday.format(new Date(`${date}T00:00:00Z`));

const nextDay = (date: string) =>
  new Date(Date.parse(date) + 86_400_000).toISOString().slice(0, 10);

export const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]!
    : (sorted[middle - 1]! + sorted[middle]!) / 2;
};

export function findAnomalies(input: {
  period: Period;
  today: string;
  /** Première journée du cahier : rien ne manque avant elle. */
  firstDate: string | null;
  days: Pick<DayRow, 'date' | 'status'>[];
  operations: OperationRow[];
  /** Opérations des 90 jours qui servent de référence aux montants. */
  history: OperationRow[];
}): Anomaly[] {
  const { period, today, firstDate, days, operations, history } = input;
  const found: Anomaly[] = [];

  const same = new Map<string, OperationRow[]>();
  for (const o of operations) {
    const key = JSON.stringify([o.date, o.categoryId, o.amount, o.label]);
    same.set(key, [...(same.get(key) ?? []), o]);
  }
  for (const group of same.values()) {
    const first = group[0]!;
    if (group.length < 2) continue;
    found.push({
      type: 'duplicate',
      date: first.date,
      operationIds: group.map((o) => o.id),
      detail: `${group.length} lignes identiques : ${first.label}, ${first.amount} Ar.`,
    });
  }

  for (const o of operations) {
    const values = history
      .filter((h) => h.categoryId === o.categoryId)
      .map((h) => h.amount);
    if (values.length < MIN_VALUES) continue;
    const usual = median(values);
    if (o.amount <= FACTOR * usual) continue;
    found.push({
      type: 'unusual-amount',
      date: o.date,
      operationIds: [o.id],
      detail: `${o.label} : ${o.amount} Ar, plus de ${FACTOR} fois la médiane de la rubrique (${usual} Ar).`,
    });
  }

  const byDate = new Map(days.map((d) => [d.date, d]));
  const start = firstDate && firstDate > period.from ? firstDate : period.from;
  for (
    let date = start;
    firstDate && date <= period.to && date < today;
    date = nextDay(date)
  ) {
    const journal = byDate.get(date);
    if (!journal) {
      found.push({
        type: 'missing-day',
        date,
        operationIds: [],
        detail: `Aucune journée ce ${weekdayOf(date)} (jours de fermeture inconnus).`,
      });
    } else if (journal.status === 'locked') {
      found.push({
        type: 'unvalidated-day',
        date,
        operationIds: [],
        detail: 'Journée passée jamais validée.',
      });
    }
  }
  return found;
}
