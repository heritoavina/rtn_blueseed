import type { Totals } from '@/types/journal';
import { formatNumber, formatSigned } from './format';

/** Vrai si la rubrique n'a que des lignes Neutre : elles ne comptent pas dans le solde. */
export const onlyNeutral = (t?: Totals) => !!t && !t.income && !t.expense && t.neutral > 0;

/** Total d'une rubrique : entrées − sorties (calculées par le serveur), ou somme des lignes Neutre. */
export const categoryTotal = (t?: Totals) =>
  onlyNeutral(t) ? formatNumber(t!.neutral) : formatSigned(t?.balance ?? 0);
