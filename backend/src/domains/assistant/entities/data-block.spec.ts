import { dataBlocks } from './data-block.js';

const totals = { income: 10, expense: 4, neutral: 0, balance: 6, count: 2 };

describe('chiffres montrés dans la discussion', () => {
  it('reprend les totaux de l’outil et nomme les rubriques', () => {
    const [block] = dataBlocks(
      'summary',
      { totals, rows: [{ key: 'depenses', ...totals }] },
      new Map([['depenses', 'Dépenses']]),
    );
    expect(block!.totals).toEqual(totals);
    expect(block!.rows).toEqual([{ label: 'Dépenses', ...totals }]);
  });

  it('compare la période récente à l’ancienne, quel que soit l’ordre', () => {
    const side = (from: string, income: number) => ({
      period: { from, to: from },
      totals: { ...totals, income },
      rows: [],
    });
    const [block] = dataBlocks(
      'compare',
      { a: side('2026-12-28', 110), b: side('2026-12-21', 100) },
      new Map(),
    );
    expect(block!.previous!.income).toBe(100);
    expect(block!.change!.income).toBe(10);
  });

  it('signale une journée absente, et rien pour un autre outil', () => {
    expect(
      dataBlocks('day', { date: '2026-12-01', day: null }, new Map())[0],
    ).toMatchObject({ kind: 'day', status: null });
    expect(dataBlocks('reference', {}, new Map())).toEqual([]);
  });
});
