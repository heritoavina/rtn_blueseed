import type { DayRow } from '../../report/entities/report-entity.js';
import { median, weekdayOf } from './anomaly-entity.js';

const SAMPLES = 8;

type Sample = Pick<DayRow, 'date' | 'status' | 'income' | 'expense' | 'count'>;

const spread = (values: number[]) =>
  values.length
    ? {
        median: Math.round(median(values)),
        min: Math.min(...values),
        max: Math.max(...values),
      }
    : null;

/** Règle choisie : les 8 derniers mêmes jours de la semaine, hors journées en cours ou vides. */
export function estimateDay(date: string, days: Sample[]) {
  const weekday = weekdayOf(date);
  const samples = days
    .filter(
      (d) =>
        d.date < date &&
        d.status !== 'open' &&
        d.count > 0 &&
        weekdayOf(d.date) === weekday,
    )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, SAMPLES);
  return {
    date,
    weekday,
    basedOn: samples.map((d) => d.date),
    income: spread(samples.map((d) => d.income)),
    expense: spread(samples.map((d) => d.expense)),
  };
}

/** En dessous, ce jour de la semaine est tenu pour fermé : au moins 4 des 8 dernières semaines. */
const OPEN_WEEKS = 4;

const back = (date: string, days: number) =>
  new Date(Date.parse(date) - days * 86_400_000).toISOString().slice(0, 10);

/** Règle choisie : somme des estimations (médianes) de chaque jour, jours habituellement fermés ignorés. */
export function estimatePeriod(dates: string[], today: string, days: Sample[]) {
  const written = new Set(days.filter((d) => d.count > 0).map((d) => d.date));
  const open = (date: string) => {
    // Les 8 derniers mêmes jours de la semaine passés, à partir d'aujourd'hui.
    const gap = (Date.parse(date) - Date.parse(today)) / 86_400_000;
    const last = back(date, 7 * Math.max(1, Math.ceil(gap / 7)));
    let found = 0;
    for (let week = 0; week < SAMPLES; week++) {
      if (written.has(back(last, 7 * week))) found += 1;
    }
    return found >= OPEN_WEEKS;
  };
  const estimates = dates.filter(open).map((date) => {
    const { income, expense } = estimateDay(date, days);
    return { date, income: income?.median ?? 0, expense: expense?.median ?? 0 };
  });
  return {
    from: dates[0]!,
    to: dates.at(-1)!,
    days: estimates,
    skipped: dates.filter((d) => !estimates.some((e) => e.date === d)),
    income: estimates.reduce((sum, e) => sum + e.income, 0),
    expense: estimates.reduce((sum, e) => sum + e.expense, 0),
  };
}
