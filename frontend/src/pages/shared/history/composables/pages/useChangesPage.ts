import { computed } from 'vue';
import { useLive } from '@/composables/useLive';
import { listChanges } from '@/services/report';
import { useCategoryStore } from '@/stores/category';
import type { OperationInput } from '@/types/journal';
import type { ChangeRow } from '@/types/report';
import { formatAr, formatQuantity } from '@/utils/format';
import { usePeriod } from './usePeriod';

const DIRECTIONS = { in: 'Entrée', out: 'Sortie', neutral: 'Neutre' };

export function useChangesPage() {
  const categoryStore = useCategoryStore();
  const { from, to, todayError } = usePeriod();
  const live = useLive(
    () => `${from.value}_${to.value}`,
    () => (from.value && to.value ? listChanges(from.value, to.value) : null),
  );
  const category = (id: string) => categoryStore.categories.find((c) => c.id === id)?.name ?? id;

  const FIELDS: [string, (o: OperationInput) => string][] = [
    ['Rubrique', (o) => category(o.categoryId)],
    ['Libellé', (o) => o.label],
    ['Quantité', (o) => formatQuantity(o) || 'vide'],
    ['Sens', (o) => DIRECTIONS[o.direction]],
    ['Montant', (o) => formatAr(o.amount)],
    ['Observation', (o) => o.note || 'vide'],
  ];
  /** Seulement ce qui a changé. */
  const differences = ({ before, after }: ChangeRow) =>
    after
      ? FIELDS.map(([name, read]) => ({ name, old: read(before), now: read(after) })).filter(
          (d) => d.old !== d.now,
        )
      : [];

  return {
    from,
    to,
    category,
    differences,
    changes: live.data,
    error: computed(() => todayError.value || live.error.value),
  };
}
