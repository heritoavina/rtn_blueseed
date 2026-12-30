<template>
  <HistoryFrame :error="error" :loading="loading">
    <template #tools>
      <strong data-testid="month" class="month">{{ title }}</strong>
      <div class="turn">
        <q-btn outline icon="chevron_left" aria-label="Mois précédent" @click="previous" />
        <q-btn outline icon="chevron_right" aria-label="Mois suivant" @click="next" />
      </div>
    </template>

    <div class="calendar">
      <span v-for="d in WEEK" :key="d" class="week">{{ d }}</span>
      <template v-for="(c, i) in cells" :key="c?.date ?? `vide-${i}`">
        <span v-if="!c" class="blank" />
        <component
          :is="c.row || c.creatable ? 'button' : 'div'"
          v-else
          class="day"
          :class="{ today: c.date === today }"
          :data-testid="c.date === today ? 'day-today' : undefined"
          :type="c.row || c.creatable ? 'button' : undefined"
          @click="open(c)"
        >
          <span class="number">{{ Number(c.date.slice(8)) }}</span>
          <template v-if="c.row">
            <StatusStamp :status="c.row.status" short />
            <span class="amount">{{ formatSigned(c.row.balance) }}</span>
          </template>
          <span v-else-if="c.creatable" class="create">Créer la journée</span>
        </component>
      </template>
    </div>
    <!-- Sur téléphone, l'état n'est plus qu'un point : la légende le nomme. -->
    <p class="legend">
      <span v-for="state in STATES" :key="state"><StatusStamp :status="state" short /></span>
    </p>

    <ConfirmDialog
      v-model="confirming"
      title="Créer la journée d’aujourd’hui ?"
      action="Créer la journée"
      @confirm="create"
    />
  </HistoryFrame>
</template>

<script setup lang="ts">
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import HistoryFrame from './components/HistoryFrame.vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import StatusStamp from '@/components/StatusStamp.vue';
import { formatSigned } from '@/utils/format';
import { useCalendarPage } from './composables/pages/useCalendarPage';

const WEEK = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const { today, title, cells, loading, create, error, previous, next } = useCalendarPage();
const STATES = ['open', 'validated', 'locked'] as const;
const router = useRouter();
const confirming = ref(false);

function open(cell: { date: string; row?: unknown; creatable: boolean }) {
  if (cell.row) void router.push(`/journal/${cell.date}`);
  else if (cell.creatable) confirming.value = true;
}
</script>

<style scoped>
.month {
  font-size: 20px;
}
.month::first-letter {
  text-transform: uppercase;
}
.turn {
  display: flex;
  gap: 8px;
}
/* Un pixel de fond entre les cases : le quadrillage du cahier. */
.calendar {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 1px;
  padding-top: 1px;
  background: var(--rule);
}
.week {
  padding: 10px 12px;
  background: var(--paper);
  color: var(--stone);
  font-size: 14px;
  font-weight: 600;
}
.day,
.blank {
  min-height: 96px;
  background: var(--card);
}
.blank {
  background: var(--paper);
}
.day {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: 10px 12px;
  border: 0;
  color: var(--stone);
  font: inherit;
  text-align: left;
}
button.day {
  color: var(--text);
  cursor: pointer;
}
button.day:hover {
  background: var(--veil);
}
button.day:focus-visible {
  outline-offset: -3px;
}
.number {
  font-weight: 700;
}
.today .number {
  min-width: 28px;
  margin: -3px 0 -3px -6px;
  padding: 3px 6px;
  border-radius: 8px;
  background: var(--ink);
  color: #fff;
  text-align: center;
}
.amount {
  margin-top: auto;
  font-size: 14px;
  font-weight: 600;
}
.create {
  color: var(--ink);
  font-size: 14px;
  font-weight: 600;
}
.legend {
  display: none;
}
@media (max-width: 700px) {
  .week {
    padding: 8px 0;
    font-size: 13px;
    text-align: center;
  }
  .day,
  .blank {
    min-height: 58px;
  }
  .day {
    align-items: center;
    padding: 8px 2px;
  }
  .today .number {
    margin: -3px 0;
  }
  .amount,
  .create {
    display: none;
  }
  .day > .badge {
    width: 10px;
    height: 10px;
    padding: 0;
    border-radius: 50%;
    background: currentColor;
    font-size: 0;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 14px 16px;
    border-top: 1px solid var(--rule);
  }
}
</style>
