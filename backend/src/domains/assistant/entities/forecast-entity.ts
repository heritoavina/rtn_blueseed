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
