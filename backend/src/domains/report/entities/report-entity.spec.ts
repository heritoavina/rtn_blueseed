import {
  checkPeriod,
  groupTotals,
  matchesText,
  sumTotals,
} from './report-entity.js';

const op = (
  amount: number,
  direction: 'in' | 'out' | 'neutral',
  date = '2026-12-28',
) => ({
  id: amount,
  date,
  categoryId: 'vente-tsena',
  label: 'Vente',
  note: '',
  createdBy: 'agent',
  amount,
  direction,
});

describe('report', () => {
  it('ne compte pas le neutre dans le solde', () => {
    expect(
      sumTotals([op(1000, 'in'), op(300, 'out'), op(50, 'neutral')]),
    ).toEqual({
      income: 1000,
      expense: 300,
      neutral: 50,
      balance: 700,
      count: 3,
    });
  });

  it('donne des zéros pour une période vide', () => {
    expect(sumTotals([])).toEqual({
      income: 0,
      expense: 0,
      neutral: 0,
      balance: 0,
      count: 0,
    });
    expect(groupTotals([], 'day')).toEqual([]);
  });

  it('groupe par semaine du lundi au dimanche, par mois et par rubrique', () => {
    // 2026-12-28 est un lundi.
    const rows = [
      op(1, 'in', '2026-12-27'),
      op(2, 'in', '2026-12-28'),
      op(4, 'in', '2027-01-03'),
    ];
    expect(groupTotals(rows, 'week').map((r) => [r.key, r.income])).toEqual([
      ['2026-12-21', 1],
      ['2026-12-28', 6],
    ]);
    expect(groupTotals(rows, 'month').map((r) => r.key)).toEqual([
      '2026-12',
      '2027-01',
    ]);
    expect(groupTotals(rows, 'category')).toHaveLength(1);
  });

  it('refuse une période inversée, trop longue ou mal formée', () => {
    expect(checkPeriod('2026-12-01', '2026-12-01')).toEqual({
      from: '2026-12-01',
      to: '2026-12-01',
    });
    expect(checkPeriod('2026-01-01', '2027-02-04')).toBeTruthy(); // 400 jours
    for (const [from, to] of [
      ['2026-12-02', '2026-12-01'],
      ['2026-01-01', '2027-02-05'],
      ['2026-02-30', '2026-03-01'],
      [undefined, '2026-03-01'],
    ]) {
      expect(() => checkPeriod(from, to)).toThrow();
    }
  });

  it('cherche sans tenir compte des accents ni de la casse', () => {
    expect(matchesText('Électricité du dépôt', 'electricite')).toBe(true);
    expect(matchesText('Vente', 'DÉ')).toBe(false);
  });
});
