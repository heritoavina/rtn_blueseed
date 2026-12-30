<template>
  <div v-if="today" class="day no-print">
    <q-btn v-if="date !== today" outline no-caps label="Aujourd’hui" @click="choose(today)" />
    <q-btn
      outline
      icon="chevron_left"
      aria-label="Jour précédent"
      @click="choose(addDays(date, -1))"
    />
    <!-- Tout le bouton ouvre le calendrier, pas seulement l'icône. -->
    <q-btn
      outline
      no-caps
      class="date"
      icon-right="event"
      :label="formatDate(date)"
      :aria-label="`Choisir la date, ${formatDate(date)}`"
    >
      <q-popup-proxy ref="popup" anchor="bottom right" self="top right" :offset="[0, 8]">
        <q-date
          :model-value="date"
          mask="YYYY-MM-DD"
          minimal
          no-unset
          :options="(day: string) => day <= today.replaceAll('-', '/')"
          :navigation-max-year-month="today.slice(0, 7).replace('-', '/')"
          @update:model-value="pick"
        />
      </q-popup-proxy>
    </q-btn>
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
import { useTemplateRef } from 'vue';
import type { QPopupProxy } from 'quasar';
import { useRoute, useRouter } from 'vue-router';
import { addDays, formatDate } from '@/utils/format';

const props = defineProps<{ date: string; today: string }>();
const route = useRoute();
const router = useRouter();
const popup = useTemplateRef<QPopupProxy>('popup');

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

function pick(value: unknown) {
  popup.value?.hide();
  if (typeof value === 'string') choose(value);
}
</script>

<style scoped>
.day {
  display: flex;
  gap: 8px;
  align-items: stretch;
}
/* Voile gris au survol, comme le bouton Menu, mais pas après un clic. */
.day :deep(.q-btn:not(:hover) > .q-focus-helper) {
  opacity: 0;
}
@media (max-width: 600px) {
  .date {
    flex: 1;
  }
}
</style>
