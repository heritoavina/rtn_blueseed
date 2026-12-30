import { findAnomalies } from './anomaly-entity.js';

const op = (
  id: number,
  amount: number,
  date = '2026-12-28',
  label = `L${id}`,
) => ({
  id,
  date,
  categoryId: 'depenses',
  label,
  note: '',
  createdBy: 'agent',
  direction: 'out' as const,
  amount,
});
const day = (date: string, status: 'validated' | 'locked' | 'open') => ({
  date,
  status,
});
const usual = Array.from({ length: 10 }, (_, i) => op(i + 1, 1000 + i));
const base = {
  period: { from: '2026-12-28', to: '2026-12-30' },
  today: '2026-12-30',
  firstDate: '2026-12-01',
  days: [day('2026-12-28', 'validated'), day('2026-12-29', 'validated')],
};
const types = (operations: ReturnType<typeof op>[], extra = {}) =>
  findAnomalies({ ...base, operations, history: operations, ...extra }).map(
    (a) => a.type,
  );

describe('anomalies', () => {
  it('repère un doublon et un montant inhabituel', () => {
    const twin = op(20, 1000, '2026-12-28', 'Gardien');
    expect(types([...usual, twin, { ...twin, id: 21 }, op(30, 9000)])).toEqual([
      'duplicate',
      'unusual-amount',
    ]);
  });

  it('ne juge pas un montant avec moins de 10 valeurs de référence', () => {
    expect(types([...usual.slice(0, 8), op(30, 9000)])).toEqual([]);
  });

  it('signale la journée non validée et le jour sans journée, jamais aujourd’hui ni avant le début du cahier', () => {
    expect(
      findAnomalies({
        ...base,
        period: { from: '2026-11-29', to: '2026-12-31' },
        firstDate: '2026-12-28',
        days: [day('2026-12-28', 'locked'), day('2026-12-30', 'open')],
        operations: [],
        history: [],
      }).map((a) => [a.type, a.date]),
    ).toEqual([
      ['unvalidated-day', '2026-12-28'],
      ['missing-day', '2026-12-29'],
    ]);
  });
});
