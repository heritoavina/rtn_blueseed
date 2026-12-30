import {
  checkDate,
  checkOperation,
  computeTotals,
  journalStatus,
  buildJournal,
} from './journal-entity.js';

const input = {
  categoryId: 'vente-tsena',
  label: 'Test',
  amount: 1000,
  direction: 'in',
  note: '',
} as const;

describe('journal', () => {
  it('ne compte pas les lignes neutres', () => {
    const operations = [
      { ...input, id: 1 },
      { ...input, id: 2, direction: 'out' as const, amount: 300 },
      { ...input, id: 3, direction: 'neutral' as const },
    ];
    expect(computeTotals(operations)).toEqual({
      income: 1000,
      expense: 300,
      balance: 700,
    });
  });

  it('verrouille une journée passée non validée', () => {
    const record = { date: '2026-12-28', validatedAt: null, operations: [] };
    expect(journalStatus(record, '2026-12-28')).toBe('open');
    expect(journalStatus(record, '2026-12-29')).toBe('locked');
    expect(journalStatus({ ...record, validatedAt: 1 }, '2026-12-28')).toBe(
      'validated',
    );
  });

  it('refuse les saisies et les dates invalides', () => {
    for (const wrong of [
      { amount: 0 },
      { amount: 1.5 },
      { label: ' ' },
      { categoryId: '' },
    ]) {
      expect(() => checkOperation({ ...input, ...wrong })).toThrow();
    }
    expect(() => checkDate('2026-02-30')).toThrow();
  });
});

describe('Solde de la journée', () => {
  const day = (lines: [string, number, 'in' | 'out' | 'neutral'][]) =>
    buildJournal(
      {
        date: '2026-12-30',
        validatedAt: null,
        operations: lines.map(([categoryId, amount, direction], i) => ({
          id: i + 1,
          categoryId,
          label: 'x',
          amount,
          direction,
          note: '',
        })),
      },
      '2026-12-30',
    );
  const sum = (j: ReturnType<typeof day>) =>
    Object.values(j.categoryTotals).reduce((n, t) => n + t.balance, 0);

  it('retrouve le total d’une page réelle du cahier', () => {
    const j = day([
      ['vente-tsena', 5_380_000, 'in'],
      ['vente-gros-paye', 24_954_000, 'in'],
      ['vola-autre', 9_120_000, 'in'],
      ['mvola', 500_000, 'out'],
      ['depenses', 29_304_100, 'out'],
      ['paye-taloha', 1_400_000, 'in'],
    ]);
    expect(j.totals.balance).toBe(11_049_900);
    expect(sum(j)).toBe(11_049_900);
  });

  it('suit le sens choisi dans toutes les rubriques, sans compter le neutre', () => {
    const j = day([
      ['mvola', 500, 'in'],
      ['achat-tsena', 200, 'out'],
      ['vente-gros-livre', 1000, 'in'],
      ['arrivage', 900, 'neutral'],
    ]);
    expect(j.categoryTotals['mvola']!.balance).toBe(500);
    expect(j.categoryTotals['arrivage']!.neutral).toBe(900);
    expect(j.totals.balance).toBe(1300);
    expect(sum(j)).toBe(1300);
  });

  it('une journée vide vaut zéro', () => {
    expect(day([]).totals.balance).toBe(0);
  });
});
