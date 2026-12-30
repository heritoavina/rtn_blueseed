<template>
  <HistoryFrame :error="error" :loading="!days && !error">
    <template #tools>
      <div class="compare">
        <q-btn
          unelevated
          color="primary"
          no-caps
          :label="selected.length ? `Comparer (${selected.length})` : 'Comparer'"
          :disable="!ready"
          @click="compare"
        />
        <p v-if="selected.length > 5">5 journées au plus.</p>
        <p v-else-if="!ready">Cochez de 2 à 5 journées.</p>
      </div>
      <PeriodFields v-model:from="from" v-model:to="to" />
    </template>

    <div v-if="days" class="scroll-x">
      <table class="sums">
        <thead>
          <tr>
            <th class="tick"><span class="tw:sr-only">Choisir</span></th>
            <th>Date</th>
            <th class="left">État</th>
            <th>Entrées</th>
            <th>Sorties</th>
            <th>Solde</th>
            <th class="go"><span class="tw:sr-only">Ouvrir</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in days" :key="d.date" :class="{ picked: selected.includes(d.date) }">
            <td class="tick">
              <q-checkbox
                v-model="selected"
                :val="d.date"
                :aria-label="`Choisir le ${formatDate(d.date)}`"
              />
            </td>
            <td>
              <router-link class="row-link" :to="`/journal/${d.date}`">{{
                formatDate(d.date)
              }}</router-link>
            </td>
            <td class="left"><StatusStamp :status="d.status" short /></td>
            <AmountCells :t="d" />
            <td class="go"><q-icon name="chevron_right" size="20px" /></td>
          </tr>
          <tr v-if="!days.length">
            <td colspan="7" class="none">Aucune journée sur cette période.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <q-dialog :model-value="!!comparison" @update:model-value="comparison = null">
      <q-card class="tw:w-full" style="max-width: 900px">
        <q-card-section>
          <h2 class="section-title">Comparaison</h2>
          <CompareTable
            v-if="comparison"
            :days="comparison.days"
            :categories="categoryStore.categories"
          />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup outline label="Fermer" no-caps />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </HistoryFrame>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AmountCells from '@/components/AmountCells.vue';
import PeriodFields from '@/components/PeriodFields.vue';
import StatusStamp from '@/components/StatusStamp.vue';
import { formatDate } from '@/utils/format';
import HistoryFrame from './components/HistoryFrame.vue';
import CompareTable from './components/CompareTable.vue';
import { useHistoryPage } from './composables/pages/useHistoryPage';

const { categoryStore, from, to, days, selected, comparison, compare, error } = useHistoryPage();

const ready = computed(() => selected.value.length >= 2 && selected.value.length <= 5);
</script>

<style scoped>
.compare {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
}
.compare .q-btn {
  min-height: 44px;
}
.picked {
  background: var(--veil);
}
/* La case se coche ; le reste de la ligne ouvre la journée. */
.tick {
  position: relative;
  z-index: 1;
  width: 56px;
  padding: 2px 4px 2px 12px !important;
}
/* Sur téléphone : date, état et solde. Le détail est dans la journée. */
@media (max-width: 600px) {
  .sums :is(th, td):is(:nth-child(4), :nth-child(5)) {
    display: none;
  }
}
</style>
