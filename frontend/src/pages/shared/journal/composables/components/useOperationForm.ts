import { ref } from 'vue';
import type { Direction, Operation, OperationInput } from '@/types/journal';

/** « 450 000 » est une façon normale d'écrire un montant. */
export const stripSpaces = (v: string) => v.replace(/\s/g, '');

export function useOperationForm(categoryId: () => string, fallback: () => Direction | null) {
  const id = ref<number>();
  const label = ref('');
  const amount = ref('');
  const note = ref('');
  const direction = ref<Direction | null>(fallback());

  function reset() {
    id.value = undefined;
    label.value = amount.value = note.value = '';
    direction.value = fallback();
  }

  function edit(o: Operation) {
    id.value = o.id;
    label.value = o.label;
    amount.value = String(o.amount);
    note.value = o.note;
    direction.value = o.direction;
  }

  function input(): OperationInput | null {
    if (!direction.value) return null;
    return {
      categoryId: categoryId(),
      label: label.value.trim(),
      amount: Number(stripSpaces(amount.value)),
      direction: direction.value,
      note: note.value.trim(),
    };
  }

  return { id, label, amount, note, direction, reset, edit, input };
}
