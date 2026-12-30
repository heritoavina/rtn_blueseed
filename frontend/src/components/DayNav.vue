<template>
  <div v-if="today" class="day no-print">
    <q-btn v-if="date !== today" outline no-caps label="Aujourd’hui" @click="choose(today)" />
    <q-btn
      outline
      icon="chevron_left"
      aria-label="Jour précédent"
      @click="choose(addDays(date, -1))"
    />
    <input
      type="date"
      aria-label="Date"
      :value="date"
      :max="today"
      @change="choose(($event.target as HTMLInputElement).value)"
    />
    <q-btn
      outline
      icon="chevron_right"
      aria-label="Jour suivant"
      :disable="date >= today"
      @click="choose(addDays(date, 1))"
    />
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { addDays } from '@/utils/format';

const props = defineProps<{ date: string; today: string }>();
const route = useRoute();
const router = useRouter();

// La journée choisie vit dans l'adresse ; sans date, c'est la journée du jour.
function choose(value: string) {
  if (!value || value > props.today) return;
  const chosen = value === props.today ? '' : value;
  if (route.path.startsWith('/journal')) {
    void router.replace(chosen ? `/journal/${chosen}` : '/journal');
  } else {
    void router.replace({ query: chosen ? { date: chosen } : {} });
  }
}
</script>

<style scoped>
@media (max-width: 600px) {
  input {
    flex: 1;
  }
}
.day {
  display: flex;
  gap: 8px;
  align-items: stretch;
}
input {
  min-width: 0;
  min-height: 44px;
  padding: 0 12px;
  border: 0;
  border-radius: 10px;
  background: var(--card);
  color: var(--text);
  font:
    600 15px/1.5 Manrope,
    system-ui,
    sans-serif;
}
</style>
