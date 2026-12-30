import { computed, ref } from 'vue';
import { useLive } from '@/composables/useLive';
import { compareDays, listDays } from '@/services/report';
import { useCategoryStore } from '@/stores/category';
import type { Comparison } from '@/types/report';
import { usePeriod } from './usePeriod';

export function useHistoryPage() {
  const categoryStore = useCategoryStore();
  const { from, to, todayError } = usePeriod();
  const selected = ref<string[]>([]);
  const comparison = ref<Comparison | null>(null);
  const compareError = ref('');

  const live = useLive(
    () => `${from.value}_${to.value}`,
    () => (from.value && to.value ? listDays(from.value, to.value) : null),
  );
  const days = computed(() => live.data.value && [...live.data.value].reverse());

  async function compare() {
    compareError.value = '';
    try {
      comparison.value = await compareDays([...selected.value].sort());
    } catch (e) {
      compareError.value = (e as Error).message;
    }
  }

  return {
    categoryStore,
    from,
    to,
    days,
    selected,
    comparison,
    compare,
    error: computed(() => compareError.value || todayError.value || live.error.value),
  };
}
