import { computed, ref } from 'vue';
import { useLive } from '@/composables/useLive';
import { getSummary, listOperations } from '@/services/report';
import { useCategoryStore } from '@/stores/category';
import type { SummaryGroup } from '@/types/report';
import { downloadOperations } from '@/utils/operations-csv';
import { usePeriod } from './usePeriod';

export function useRecapPage() {
  const categoryStore = useCategoryStore();
  const { from, to, todayError } = usePeriod();
  const groupBy = ref<SummaryGroup>('category');
  const exportError = ref('');

  const live = useLive(
    () => `${from.value}_${to.value}_${groupBy.value}`,
    () => (from.value && to.value ? getSummary(from.value, to.value, groupBy.value) : null),
  );

  function name(key: string) {
    if (groupBy.value === 'month') return key.split('-').reverse().join('/');
    return categoryStore.categories.find((c) => c.id === key)?.name ?? key;
  }

  async function exportCsv() {
    exportError.value = '';
    try {
      downloadOperations(
        `operations-${from.value}-${to.value}.csv`,
        await listOperations(from.value, to.value),
        categoryStore.categories,
      );
    } catch (e) {
      exportError.value = (e as Error).message;
    }
  }

  return {
    from,
    to,
    groupBy,
    summary: live.data,
    name,
    exportCsv,
    error: computed(() => exportError.value || todayError.value || live.error.value),
  };
}
