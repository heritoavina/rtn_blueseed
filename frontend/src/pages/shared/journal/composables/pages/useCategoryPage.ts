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
  // Total calculé par le serveur : somme des lignes, quelle que soit leur étiquette.
  const total = computed(() => {
    const t = base.journal.value?.categoryTotals[category.value?.id ?? ''];
    return t ? t.income + t.expense + t.neutral : 0;
  });
  const categoriesLoading = computed(() => base.categoryStore.loading);

  return { ...base, category, categoriesLoading, operations, total };
}
