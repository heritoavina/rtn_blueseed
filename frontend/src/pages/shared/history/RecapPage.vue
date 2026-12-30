<template>
  <q-page class="column-page">
    <div class="page-head">
      <PageTitle>Récapitulation</PageTitle>
      <q-btn-toggle
        v-model="groupBy"
        no-caps
        unelevated
        toggle-color="primary"
        class="no-print"
        :options="[
          { label: 'Par rubrique', value: 'category' },
          { label: 'Par mois', value: 'month' },
        ]"
      />
      <q-btn outline color="primary" icon="print" label="Imprimer / PDF" no-caps @click="print" />
      <q-btn
        outline
        color="primary"
        icon="download"
        label="Exporter en CSV"
        no-caps
        :disable="!summary"
        @click="exportCsv"
      />
      <q-space />
      <PeriodFields v-model:from="from" v-model:to="to" />
    </div>
    <p class="print-only">Du {{ formatDate(from) }} au {{ formatDate(to) }}</p>
    <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
    <q-spinner v-if="!summary && !error" size="2em" />

    <div v-else-if="summary" class="scroll-x">
      <table class="ledger">
        <thead>
          <tr>
            <th>{{ groupBy === 'month' ? 'Mois' : 'Rubrique' }}</th>
            <th class="num">Lignes</th>
            <th class="num">Entrées</th>
            <th class="num">Sorties</th>
            <th class="num">Neutre</th>
            <th class="num">Solde</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in summary.rows" :key="r.key">
            <td>{{ name(r.key) }}</td>
            <td class="num">{{ r.count }}</td>
            <td class="num">{{ formatAr(r.income) }}</td>
            <td class="num">{{ formatAr(r.expense) }}</td>
            <td class="num">{{ formatAr(r.neutral) }}</td>
            <td class="num">{{ formatAr(r.balance) }}</td>
          </tr>
          <tr v-if="!summary.rows.length">
            <td colspan="6">Aucune opération sur cette période.</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td>Total</td>
            <td class="num">{{ summary.totals.count }}</td>
            <td class="num">{{ formatAr(summary.totals.income) }}</td>
            <td class="num">{{ formatAr(summary.totals.expense) }}</td>
            <td class="num">{{ formatAr(summary.totals.neutral) }}</td>
            <td class="num">{{ formatAr(summary.totals.balance) }}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import PageTitle from '@/components/PageTitle.vue';
import PeriodFields from '@/components/PeriodFields.vue';
import { formatAr, formatDate } from '@/utils/format';
import { useRecapPage } from './composables/pages/useRecapPage';

const { from, to, groupBy, summary, name, exportCsv, error } = useRecapPage();
const print = () => window.print();
</script>
