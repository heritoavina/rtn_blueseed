import type { Category, Operation } from '@/types/journal';
import { downloadCsv } from './csv';

const LABELS = { in: 'Entrée', out: 'Sortie', neutral: 'Neutre' };

export function downloadOperations(
  name: string,
  operations: (Operation & { date: string })[],
  categories: Category[],
) {
  const names = new Map(categories.map((c) => [c.id, c.name]));
  downloadCsv(name, [
    [
      'Date',
      'Rubrique',
      'Libellé',
      'Quantité',
      'Unité',
      'Étiquette',
      'Montant (Ar)',
      'Observation',
    ],
    ...operations.map((o) => [
      formatted(o.date),
      names.get(o.categoryId) ?? o.categoryId,
      o.label,
      // Virgule décimale : les tableurs en français la lisent comme un nombre.
      o.quantity?.toString().replace('.', ',') ?? '',
      o.unit ?? '',
      LABELS[o.direction],
      o.amount,
      o.note,
    ]),
  ]);
}

const formatted = (date: string) => date.split('-').reverse().join('/');
