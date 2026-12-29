import { computed, type Ref } from 'vue';
import { useSessionStore } from '@/stores/session';
import type { Journal } from '@/types/journal';

// Confort d'affichage seulement : le serveur refait ces vérifications.
export function useReadOnly(journal: Ref<Journal | null>) {
  const store = useSessionStore();
  return computed(() => journal.value?.status !== 'open' || store.session?.role === 'developer');
}
