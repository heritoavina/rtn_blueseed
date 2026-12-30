<template>
  <q-page class="column-page">
    <div class="page-head">
      <PageTitle>Calendrier</PageTitle>
      <q-space />
      <q-btn flat round icon="chevron_left" aria-label="Mois précédent" @click="previous" />
      <strong data-testid="month" class="month">{{ title }}</strong>
      <q-btn flat round icon="chevron_right" aria-label="Mois suivant" @click="next" />
    </div>
    <p v-if="error" class="text-negative" role="alert">{{ error }}</p>

    <div class="calendar">
      <strong v-for="d in WEEK" :key="d">{{ d }}</strong>
      <template v-for="(c, i) in cells" :key="c?.date ?? i">
        <span v-if="!c" />
        <component
          :is="c.row || c.creatable ? 'button' : 'div'"
          v-else
          class="day"
          :class="{ today: c.date === today }"
          :data-testid="c.date === today ? 'day-today' : undefined"
          :type="c.row || c.creatable ? 'button' : undefined"
          @click="open(c)"
        >
          <span>{{ Number(c.date.slice(8)) }}</span>
          <template v-if="c.row">
            <StatusStamp v-if="c.row.status === 'open'" status="open" />
            <span v-else-if="c.row.status === 'validated'" class="text-positive">Validée</span>
            <span v-else class="text-grey-8">Non validée</span>
          </template>
          <span v-else-if="c.creatable" class="text-primary">Créer la journée</span>
        </component>
      </template>
    </div>

    <q-dialog v-model="confirming">
      <q-card>
        <q-card-section>Créer la journée d’aujourd’hui ?</q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Annuler" no-caps />
          <q-btn v-close-popup color="primary" label="Créer la journée" no-caps @click="create" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import PageTitle from '@/components/PageTitle.vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import StatusStamp from '@/components/StatusStamp.vue';
import { useCalendarPage } from './composables/pages/useCalendarPage';

const WEEK = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const { today, title, cells, create, error, previous, next } = useCalendarPage();
const router = useRouter();
const confirming = ref(false);

function open(cell: { date: string; row?: unknown; creatable: boolean }) {
  if (cell.row) void router.push(`/journal/${cell.date}`);
  else if (cell.creatable) confirming.value = true;
}
</script>

<style scoped>
.month {
  min-width: 10em;
  text-align: center;
  text-transform: capitalize;
}
.calendar {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
  background: var(--rule);
  border: 2px solid var(--rule);
}
.calendar > * {
  background: #fff;
  padding: 6px;
}
.day {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  min-height: 80px;
  border: 0;
  font: inherit;
  font-size: 13px;
  text-align: left;
}
button.day {
  cursor: pointer;
}
button.day:hover {
  background: var(--veil);
}
.today {
  box-shadow: inset 0 0 0 3px var(--ink);
}
@media (max-width: 600px) {
  .day {
    padding: 2px;
    font-size: 10px;
  }
}
</style>
