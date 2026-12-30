import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useJournalPage } from './useJournalPage';

export function useCategoryPage() {
  const route = useRoute();
  const base = useJournalPage();
  const category = computed(() =>
    base.categoryStore.categories.find((c) => c.id === route.params.category),
  );
  const operations = computed(
    () => base.journal.value?.operations.filter((o) => o.categoryId === category.value?.id) ?? [],
  );
  const totals = computed(() => base.journal.value?.categoryTotals[category.value?.id ?? '']);
  const categoriesLoading = computed(() => base.categoryStore.loading);

  return { ...base, category, categoriesLoading, operations, totals };
}
