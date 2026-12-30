import { ref, watch } from 'vue';
import { useToday } from '@/composables/useToday';
import { addDays } from '@/utils/format';

/** Période choisie ; par défaut les 30 derniers jours. */
export function usePeriod() {
  const { today, error } = useToday();
  const from = ref('');
  const to = ref('');
  watch(today, (value) => {
    if (!value || from.value) return;
    from.value = addDays(value, -29);
    to.value = value;
  });
  return { from, to, todayError: error };
}
