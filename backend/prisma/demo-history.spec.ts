import { DEMO_FACTS, demoHistory } from './demo-history.js';

const today = '2026-12-30';
const key = (o: {
  date: string;
  categoryId: string;
  amount: number;
  label: string;
}) => `${o.date}|${o.categoryId}|${o.amount}|${o.label}`;

describe('données de démo', () => {
  const { journals, operations } = demoHistory(today);
  const facts = DEMO_FACTS(today);

  it('est reproductible', () => {
    expect(demoHistory(today)).toEqual({ journals, operations });
  });

  it('couvre 90 jours, sans dimanche, avec un jour manquant et des journées non validées', () => {
    const dates = journals.map((j) => j.date);
    expect(dates).not.toContain(facts.missingDay);
    expect(
      dates.some((d) => new Date(`${d}T00:00:00Z`).getUTCDay() === 0),
    ).toBe(false);
    expect(dates.length).toBeGreaterThan(70);
    expect(dates.at(-1)).toBe(today);
    const open = journals.filter((j) => !j.validated).map((j) => j.date);
    expect(open).toEqual([facts.unvalidatedDay, today]);
  });

  it('contient un seul doublon et un seul montant inhabituel, connus', () => {
    const keys = operations.map(key);
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([
      key(facts.duplicate),
    ]);
    const spent = operations.filter(
      (o) => o.categoryId === facts.unusual.categoryId,
    );
    const median = spent.map((o) => o.amount).sort((a, b) => a - b)[
      Math.floor(spent.length / 2)
    ]!;
    expect(spent.filter((o) => o.amount > 3 * median).map(key)).toEqual([
      key(facts.unusual),
    ]);
  });
});
