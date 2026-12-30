/** Icônes du menu, une par rubrique (tracés SVG de la maquette). */
export const CATEGORY_ICONS: Record<string, string> = {
  'vente-tsena': 'M4 9l2-5h12l2 5M4 9v11h16V9M4 9h16M9 20v-6h6v6',
  depenses: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  'vente-gros-paye': 'M4 8l8-4 8 4v8l-8 4-8-4zM8.5 12l2.5 2.5 4.5-5',
  'vola-autre': 'M3 7h18v10H3zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5',
  mvola: 'M7 3h10v18H7zM11 18h2',
  'vente-gros-livre':
    'M2 6h12v10H2zM14 10h4l4 3v3h-8M6 16a2 2 0 100 4 2 2 0 000-4M18 16a2 2 0 100 4 2 2 0 000-4',
  transfer: 'M4 8h15l-4-4M20 16H5l4 4',
  'achat-tsena': 'M5 8h14l-1 12H6zM9 8a3 3 0 016 0',
  'non-livre': 'M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l3 2',
  'paye-taloha': 'M4 5v5h5M5 10a8 8 0 112 7M12 8v5l3 2',
  arrivage: 'M12 3v11M8 10l4 4 4-4M4 15v5h16v-5',
};

export const HOME_ICON = 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z';
export const DAY_ICON = 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4';

/** Disposition du cahier : page du haut, puis page du bas. */
export const LEAVES = [
  ['vente-tsena', 'depenses', 'vente-gros-paye', 'vente-gros-livre', 'transfer'],
  ['mvola', 'vola-autre', 'non-livre', 'achat-tsena', 'arrivage', 'paye-taloha'],
];

/** Lignes du récapitulatif, avec les mots du cahier. Le calcul est fait par le serveur. */
export const CASH_LINES = [
  ['vente-tsena', 'Vola tsena'],
  ['vente-gros-paye', 'Vola gros'],
  ['vola-autre', 'Autres'],
  ['mvola', 'Mvola'],
  ['depenses', 'Dépenses'],
  ['paye-taloha', 'Payé taloha'],
] as const;

/** Rubriques de marchandises : quantité et unité en plus du montant. */
export const WITH_UNITS = new Set([
  'vente-tsena',
  'vente-gros-paye',
  'vente-gros-livre',
  'achat-tsena',
  'non-livre',
  'arrivage',
]);
export const UNITS = ['sac', 'kg', 'carton', 'pièce', 'paquet', 'mètre', 'litre'];
