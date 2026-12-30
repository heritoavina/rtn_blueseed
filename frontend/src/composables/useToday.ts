import { onMounted, onUnmounted, ref } from 'vue';
import { getJournal } from '@/services/journal';

/** La date du jour vient du serveur (heure de Madagascar), jamais de l'appareil. */
export function useToday() {
  const today = ref('');
  const error = ref('');
  async function load() {
    try {
      today.value = (await getJournal()).today;
      error.value = '';
    } catch (e) {
      error.value = (e as Error).message;
    }
  }
  onMounted(load);
  const timer = setInterval(() => void load(), 60_000);
  onUnmounted(() => clearInterval(timer));
  return { today, error };
}
