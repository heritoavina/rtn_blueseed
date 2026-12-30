<template>
  <HistoryFrame :error="error" :loading="!summary && !error">
    <template #tools>
      <div class="choices" role="group" aria-label="Regrouper">
        <button
          v-for="g in GROUPS"
          :key="g.value"
          type="button"
          :aria-pressed="groupBy === g.value"
          @click="groupBy = g.value"
        >
          {{ g.label }}
        </button>
      </div>
      <PeriodFields v-model:from="from" v-model:to="to" />
    </template>

    <h1 class="page-title print-only">
      Récapitulation du {{ formatDate(from) }} au {{ formatDate(to) }}
    </h1>
    <template v-if="summary">
      <div class="scroll-x">
        <table class="sums">
          <thead>
            <tr>
              <th>{{ groupBy === 'month' ? 'Mois' : 'Rubrique' }}</th>
              <th>Lignes</th>
              <th>Entrées</th>
              <th>Sorties</th>
              <th>Solde</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in summary.rows" :key="r.key">
              <td>
                <strong>{{ name(r.key) }}</strong>
              </td>
              <td>{{ r.count }}</td>
              <AmountCells :t="r" />
            </tr>
            <tr v-if="!summary.rows.length">
              <td colspan="5" class="none">Aucune ligne sur cette période.</td>
            </tr>
          </tbody>
          <tfoot v-if="summary.rows.length">
            <tr>
              <td>Total</td>
              <td>{{ summary.totals.count }}</td>
              <AmountCells :t="summary.totals" />
            </tr>
          </tfoot>
        </table>
      </div>
      <div class="exports no-print">
        <q-btn outline color="primary" icon="print" label="Imprimer / PDF" no-caps @click="print" />
        <q-btn
          outline
          color="primary"
          icon="download"
          label="Exporter en CSV"
          no-caps
          @click="exportCsv"
        />
      </div>
    </template>
  </HistoryFrame>
</template>

<script setup lang="ts">
import AmountCells from '@/components/AmountCells.vue';
import HistoryFrame from './components/HistoryFrame.vue';
import PeriodFields from '@/components/PeriodFields.vue';
import { formatDate } from '@/utils/format';
import { useRecapPage } from './composables/pages/useRecapPage';

const { from, to, groupBy, summary, name, exportCsv, error } = useRecapPage();
const GROUPS = [
  { label: 'Par rubrique', value: 'category' },
  { label: 'Par mois', value: 'month' },
] as const;
const print = () => window.print();
</script>

<style scoped>
/* Comme « 7, 30, 90 jours » du tableau de bord. */
.choices {
  display: flex;
  gap: 4px;
}
.choices button {
  min-height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: 10px;
  background: none;
  color: var(--stone);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.choices button:hover {
  color: var(--text);
}
.choices button[aria-pressed='true'] {
  background: var(--veil);
  color: var(--ink);
}
.exports {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 16px 20px 20px;
  border-top: 1px solid var(--rule);
}
@media (max-width: 600px) {
  .sums tr > :nth-child(2):not(.none) {
    display: none;
  }
  .exports .q-btn {
    flex: 1 1 100%;
  }
}
</style>
