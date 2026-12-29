import {
  checkDate,
  checkOperation,
  computeTotals,
  journalStatus,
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
