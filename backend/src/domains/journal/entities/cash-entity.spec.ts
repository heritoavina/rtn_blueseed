import { categoryTotals } from '../../report/entities/report-entity.js';
import { cashSummary } from './cash-entity.js';

const line = (
  categoryId: string,
  amount: number,
  direction: 'in' | 'out' | 'neutral' = 'in',
) => ({ categoryId, amount, direction });

describe('Vola dispo', () => {
  it('retrouve le total d’une page réelle du cahier', () => {
    const { lines, available } = cashSummary(
      categoryTotals([
        line('vente-tsena', 5_380_000),
        line('vente-gros-paye', 24_954_000),
        line('vola-autre', 9_120_000),
        line('mvola', 500_000),
        line('depenses', 29_304_100, 'out'),
        line('paye-taloha', 1_400_000),
      ]),
    );
    expect(available).toBe(11_049_900);
    expect(lines['mvola']).toBe(-500_000);
    expect(lines['depenses']).toBe(-29_304_100);
  });

  it('ignore les autres rubriques et les lignes neutres', () => {
    const { available } = cashSummary(
      categoryTotals([
        line('vente-tsena', 1000),
        line('vente-tsena', 400, 'neutral'),
        line('achat-tsena', 300, 'out'),
        line('arrivage', 900, 'neutral'),
      ]),
    );
    expect(available).toBe(1000);
  });

  it('une journée vide vaut zéro', () => {
    expect(cashSummary({}).available).toBe(0);
    expect(Object.is(cashSummary({}).lines['mvola'], 0)).toBe(true);
  });
});
