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
  const total = computed(() => operations.value.reduce((t, o) => t + o.amount, 0));
  const categoriesLoading = computed(() => base.categoryStore.loading);

  return { ...base, category, categoriesLoading, operations, total };
}
