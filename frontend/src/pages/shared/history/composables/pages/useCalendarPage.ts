import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useLive } from '@/composables/useLive';
import { useToday } from '@/composables/useToday';
import { createJournal } from '@/services/journal';
import { listDays } from '@/services/report';
import { useSessionStore } from '@/stores/session';
import { addDays } from '@/utils/format';

export function useCalendarPage() {
  const router = useRouter();
  const store = useSessionStore();
  const { today, error: todayError } = useToday();
  const chosen = ref('');
  const createError = ref('');

  const month = computed(() => chosen.value || today.value.slice(0, 7));
  const first = computed(() => (month.value ? `${month.value}-01` : ''));
  const last = computed(() => (first.value ? addDays(shift(1) + '-01', -1) : ''));

  function shift(by: number) {
    const date = new Date(`${month.value}-01T00:00:00Z`);
    date.setUTCMonth(date.getUTCMonth() + by);
    return date.toISOString().slice(0, 7);
  }

  const live = useLive(
    () => `${first.value}_${last.value}`,
    () => (first.value ? listDays(first.value, last.value) : null),
  );

  const title = computed(() =>
    first.value
      ? new Date(`${first.value}T00:00:00Z`).toLocaleDateString('fr-FR', {
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        })
      : '',
  );

  const cells = computed(() => {
    if (!first.value) return [];
    // Semaine commençant le lundi.
    const blanks = (new Date(`${first.value}T00:00:00Z`).getUTCDay() + 6) % 7;
    const rows = new Map((live.data.value ?? []).map((d) => [d.date, d]));
    const dates = [];
    for (let d = first.value; d <= last.value; d = addDays(d, 1)) {
      const row = rows.get(d);
      const creatable = d === today.value && !row && store.session?.role !== 'developer';
      dates.push({ date: d, row, creatable });
    }
    // Semaines complètes, pour finir le quadrillage.
    const after = (7 - ((blanks + dates.length) % 7)) % 7;
    return [...Array<null>(blanks).fill(null), ...dates, ...Array<null>(after).fill(null)];
  });

  async function create() {
    createError.value = '';
    try {
      await createJournal();
      await router.push('/journal');
    } catch (e) {
      createError.value = (e as Error).message;
    }
  }

  return {
    today,
    title,
    cells,
    loading: computed(() => !first.value && !todayError.value),
    create,
    error: computed(() => createError.value || todayError.value || live.error.value),
    previous: () => (chosen.value = shift(-1)),
    next: () => (chosen.value = shift(1)),
  };
}
