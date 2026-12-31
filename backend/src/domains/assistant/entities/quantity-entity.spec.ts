import { quantities } from './quantity-entity.js';

const line = (
  label: string,
  unit: string | null,
  quantity: number | null,
  amount = 100,
) => ({
  label,
  unit,
  quantity,
  amount,
});

describe('quantités', () => {
  it('additionne par libellé et unité exacts, sans les lignes sans quantité', () => {
    expect(
      quantities([
        line('Ciment', 'sac', 2),
        line('Ciment', 'sac', 3),
        line('Ciment', 'sacs', 1),
        line('Clous', 'kg', null),
      ]),
    ).toEqual([
      { label: 'Ciment', unit: 'sac', quantity: 5, amount: 200, count: 2 },
      { label: 'Ciment', unit: 'sacs', quantity: 1, amount: 100, count: 1 },
    ]);
  });
});
