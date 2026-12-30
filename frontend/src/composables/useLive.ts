import { onUnmounted, ref, shallowRef, watch } from 'vue';
import { watchJournals } from '@/services/journal';

/**
 * Charge une donnée, et la relit quand les paramètres changent ou qu'un journal est modifié.
 * `fetcher` renvoie null tant que les paramètres manquent. Seule la dernière réponse compte.
 */
export function useLive<T>(params: () => string, fetcher: () => Promise<T> | null) {
  const data = shallowRef<T | null>(null);
  const error = ref('');
  let latest = 0;

  async function load() {
    const ticket = ++latest;
    const request = fetcher();
    if (!request) return;
    try {
      const result = await request;
      if (ticket !== latest) return;
      data.value = result;
      error.value = '';
    } catch (e) {
      if (ticket === latest) error.value = (e as Error).message;
    }
  }

  watch(
    params,
    () => {
      data.value = null;
      void load();
    },
    { immediate: true },
  );
  onUnmounted(watchJournals(() => void load()));

  return { data, error, reload: load };
}
