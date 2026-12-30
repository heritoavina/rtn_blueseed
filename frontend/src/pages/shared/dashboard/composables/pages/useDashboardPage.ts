import { computed, ref } from 'vue';
import { useLive } from '@/composables/useLive';
import { getDashboard } from '@/services/report';
import { useSessionStore } from '@/stores/session';
import type { OperationInput } from '@/types/journal';
import { addDays } from '@/utils/format';
import { useJournalPage } from '../../../journal/composables/pages/useJournalPage';

export const PERIODS = [
  { days: 1, label: 'Aujourd’hui' },
  { days: 7, label: '7 jours' },
  { days: 30, label: '30 jours' },
  { days: 90, label: '90 jours' },
  { days: 0, label: 'Dates choisies' },
];

export function useDashboardPage() {
  const store = useSessionStore();
  // La journée du jour sert à la saisie rapide et donne la date du serveur.
  const day = useJournalPage();
  const days = ref(30);
  const chosenFrom = ref('');
  const chosenTo = ref('');

  const period = computed(() => {
    const today = day.today.value;
    if (!today) return { from: '', to: '' };
    if (!days.value) return { from: chosenFrom.value, to: chosenTo.value };
    return { from: addDays(today, 1 - days.value), to: today };
  });

  function choose(value: number) {
    if (!value) {
      chosenFrom.value = period.value.from;
      chosenTo.value = period.value.to;
    }
    days.value = value;
  }

  const live = useLive(
    () => `${period.value.from}_${period.value.to}`,
    () =>
      period.value.from && period.value.to
        ? getDashboard(period.value.from, period.value.to)
        : null,
  );

  const canAdd = computed(
    () =>
      store.session?.role !== 'developer' &&
      (day.canCreate.value || day.journal.value?.status === 'open'),
  );

  /** La première saisie du jour crée la journée. */
  async function add(input: OperationInput) {
    if (!day.journal.value && !(await day.create())) return false;
    return day.save(input);
  }

  return {
    ...live,
    days,
    period,
    chosenFrom,
    chosenTo,
    choose,
    canAdd,
    add,
    addError: day.error,
    categoryStore: day.categoryStore,
  };
}
