import { estimateDay } from './forecast-entity.js';

const day = (
  date: string,
  income: number,
  expense = 0,
  status: 'validated' | 'locked' | 'open' = 'validated',
  count = 1,
) => ({ date, income, expense, status, count });

describe('estimation d’une journée', () => {
  // 2026-12-31 est un jeudi ; les jeudis précédents vont du 24 décembre vers le passé.
  const thursday = (weeksAgo: number) =>
    new Date(Date.parse('2026-12-31') - weeksAgo * 7 * 86_400_000)
      .toISOString()
      .slice(0, 10);

  it('prend la médiane et les bornes des 8 derniers mêmes jours', () => {
    const days = [
      day(thursday(9), 999_999),
      ...[80, 10, 30, 20, 40, 60, 50, 70].map((income, i) =>
        day(thursday(8 - i), income, income / 10, i ? 'validated' : 'locked'),
      ),
      day('2026-12-30', 5_000),
    ];
    const result = estimateDay('2026-12-31', days);
    expect(result).toMatchObject({
      date: '2026-12-31',
      weekday: 'jeudi',
      income: { median: 45, min: 10, max: 80 },
      expense: { median: 5, min: 1, max: 8 },
    });
    expect(result.basedOn).toHaveLength(8);
    expect(result.basedOn).not.toContain(thursday(9));
  });

  it('écarte la journée en cours, les journées vides et la date demandée', () => {
    const result = estimateDay('2026-12-31', [
      day(thursday(2), 0, 0, 'validated', 0),
      day(thursday(1), 100, 0, 'open'),
      day('2026-12-31', 100),
    ]);
    expect(result).toMatchObject({ basedOn: [], income: null, expense: null });
  });
});
