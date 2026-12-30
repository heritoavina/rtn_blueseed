import type { Totals } from '../../report/entities/report-entity.js';

/**
 * « Vola dispo » du cahier : l'argent en main à la fin de la journée.
 * Règle relevée sur une page du client et confirmée le 2026-12-30 :
 * Tsena + Gros + Autres − Mvola − Dépenses + Payé taloha.
 * Mvola est retiré : cet argent est sur le téléphone, pas dans la caisse.
 */
const CASH_SIGNS = {
  'vente-tsena': 1,
  'vente-gros-paye': 1,
  'vola-autre': 1,
  mvola: -1,
  // Les dépenses sont des sorties : leur solde est déjà négatif.
  depenses: 1,
  'paye-taloha': 1,
} as const;

export function cashSummary(totals: Record<string, Totals>) {
  const lines = Object.fromEntries(
    Object.entries(CASH_SIGNS).map(([id, sign]) => [
      id,
      sign * (totals[id]?.balance ?? 0) || 0,
    ]),
  );
  const available = Object.values(lines).reduce((sum, n) => sum + n, 0);
  return { lines, available };
}
