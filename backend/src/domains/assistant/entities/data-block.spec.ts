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

  it('ne montre rien pour une journée absente ou un autre outil', () => {
    expect(
      dataBlocks('day', { date: '2026-12-01', day: null }, new Map()),
    ).toEqual([]);
    expect(dataBlocks('reference', {}, new Map())).toEqual([]);
  });
});
