import { computed, ref } from 'vue';
import { useLive } from '@/composables/useLive';
import { getDashboard } from '@/services/report';
import { addDays } from '@/utils/format';
import { useJournalPage } from '../../../journal/composables/pages/useJournalPage';

export const SPANS = [7, 30, 90];

export function useDashboardPage() {
  // La journée choisie remplit le cahier ; la courbe s'arrête à cette date.
  const day = useJournalPage();
  const span = ref(30);
  const from = computed(() => (day.date.value ? addDays(day.date.value, 1 - span.value) : ''));

  const trend = useLive(
    () => `${from.value}_${day.date.value}`,
    () => (from.value ? getDashboard(from.value, day.date.value) : null),
  );

  const error = computed(() => day.error.value || trend.error.value);

  return {
    categoryStore: day.categoryStore,
    journal: day.journal,
    loading: day.loading,
    shownDate: day.shownDate,
    requested: day.requested,
    date: day.date,
    from,
    span,
    trend: trend.data,
    error,
  };
}
