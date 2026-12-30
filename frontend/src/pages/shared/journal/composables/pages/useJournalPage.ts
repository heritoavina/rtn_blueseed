import { computed, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useReadOnly } from '@/composables/useReadOnly';
import * as journals from '@/services/journal';
import { useCategoryStore } from '@/stores/category';
import { useSessionStore } from '@/stores/session';
import type { Journal, OperationInput } from '@/types/journal';

export function useJournalPage() {
  const route = useRoute();
  const store = useSessionStore();
  const categoryStore = useCategoryStore();
  const journal = ref<Journal | null>(null);
  const today = ref('');
  const loading = ref(true);
  const error = ref('');
  // Date choisie dans l'adresse ; sans elle, la journée du jour.
  const requested = computed(
    () => ((route.params.date ?? route.query.date) as string | undefined) || undefined,
  );
  const date = computed(() => requested.value ?? journal.value?.date ?? today.value);
  const readOnly = useReadOnly(journal);
  const canCreate = computed(
    () =>
      !loading.value &&
      !journal.value &&
      date.value === today.value &&
      store.session?.role !== 'developer',
  );
  const lineCounts = computed(() => {
    const counts: Record<string, number> = {};
    for (const o of journal.value?.operations ?? []) {
      counts[o.categoryId] = (counts[o.categoryId] ?? 0) + 1;
    }
    return counts;
  });

  const shownDate = computed(() => date.value.split('-').reverse().join('/'));
  // Seule la réponse à la dernière demande est affichée.
  let latest = 0;

  async function load() {
    const ticket = ++latest;
    try {
      const response = await journals.getJournal(requested.value);
      if (ticket !== latest) return;
      today.value = response.today;
      journal.value = response.journal;
      error.value = '';
    } catch (e) {
      error.value = (e as Error).message;
    } finally {
      loading.value = false;
    }
  }

  async function run(action: () => Promise<Journal>): Promise<boolean> {
    error.value = '';
    const ticket = ++latest;
    try {
      const result = await action();
      if (ticket === latest) journal.value = result;
      return true;
    } catch (e) {
      const message = (e as Error).message;
      await load(); // l'état a pu changer : validation ailleurs, minuit passé
      error.value = message;
      return false;
    }
  }

  watch(
    requested,
    () => {
      journal.value = null;
      loading.value = true;
      void load();
    },
    { immediate: true },
  );
  const stopWatching = journals.watchJournals((changed) => {
    if (!changed || !requested.value || changed === date.value) void load();
  });
  // Après minuit, sans rien saisir : l'écran doit passer à la nouvelle journée.
  const timer = setInterval(() => {
    if (!requested.value) void load();
  }, 60_000);
  onUnmounted(() => {
    stopWatching();
    clearInterval(timer);
  });

  return {
    categoryStore,
    today,
    date,
    requested,
    shownDate,
    journal,
    loading,
    error,
    readOnly,
    canCreate,
    lineCounts,
    create: () => run(() => journals.createJournal()),
    save: (input: OperationInput, id?: number) =>
      run(() => journals.saveOperation(date.value, input, id)),
    remove: (id: number) => run(() => journals.deleteOperation(date.value, id)),
    validate: () => run(() => journals.validateJournal(date.value)),
  };
}
