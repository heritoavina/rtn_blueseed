// Historique de démo reproductible : 90 jours, dimanches exclus (supposition à confirmer).
type Direction = 'in' | 'out' | 'neutral';

const LINES: [string, Direction, number, string[]][] = [
  [
    'vente-tsena',
    'in',
    180_000,
    ['Vente du matin', 'Vente du soir', 'Ciment', 'Peinture'],
  ],
  ['depenses', 'out', 20_000, ['Transport', 'Jirama', 'Repas', 'Emballage']],
  ['vente-gros-paye', 'in', 250_000, ['Client Rakoto', 'Client Rasoa']],
  ['mvola', 'in', 90_000, ['Dépôt Mvola', 'Retrait Mvola']],
  ['achat-tsena', 'out', 70_000, ['Achat au marché', 'Fer à béton']],
  [
    'vente-gros-livre',
    'neutral',
    200_000,
    ['Livraison Ambohibao', 'Livraison Itaosy'],
  ],
];

const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);

const isSunday = (date: string) =>
  new Date(`${date}T00:00:00Z`).getUTCDay() === 0;

/** Jour ouvré situé au moins « back » jours avant aujourd'hui. */
const workday = (today: string, back: number) => {
  let date = addDays(today, -back);
  while (isSunday(date)) date = addDays(date, -1);
  return date;
};

export function DEMO_FACTS(today: string) {
  return {
    missingDay: workday(today, 20),
    unvalidatedDay: workday(today, 6),
    duplicate: {
      date: workday(today, 3),
      categoryId: 'depenses',
      label: 'Gardiennage',
      amount: 15_000,
    },
    unusual: {
      date: workday(today, 10),
      categoryId: 'depenses',
      label: 'Réparation du camion',
      amount: 900_000,
    },
  };
}

export function demoHistory(today: string) {
  const facts = DEMO_FACTS(today);
  // Générateur à graine fixe : mêmes données à chaque exécution.
  let seed = 42;
  const random = () => (seed = (seed * 48_271) % 2_147_483_647) / 2_147_483_647;

  const journals: { date: string; validated: boolean }[] = [];
  const operations: {
    date: string;
    categoryId: string;
    label: string;
    amount: number;
    direction: Direction;
    note: string;
  }[] = [];

  for (let back = 89; back >= 0; back--) {
    const date = addDays(today, -back);
    if (date === facts.missingDay || (isSunday(date) && back > 0)) continue;
    journals.push({
      date,
      validated: back > 0 && date !== facts.unvalidatedDay,
    });
    for (const [categoryId, direction, base, labels] of LINES) {
      const label = labels[Math.floor(random() * labels.length)]!;
      // Entre 1 et 1,8 fois la base : aucun montant ordinaire ne paraît inhabituel.
      const amount = Math.round((base * (1 + random() * 0.8)) / 100) * 100;
      operations.push({ date, categoryId, label, amount, direction, note: '' });
    }
    if (date === facts.duplicate.date) {
      const copy = { ...facts.duplicate, direction: 'out' as const, note: '' };
      operations.push(copy, { ...copy });
    }
    if (date === facts.unusual.date) {
      operations.push({ ...facts.unusual, direction: 'out', note: '' });
    }
  }
  return { journals, operations };
}
