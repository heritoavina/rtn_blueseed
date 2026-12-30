<template>
  <q-page padding>
    <div class="page-head">
      <h1 class="page-title">Tableau de bord</h1>
      <q-btn
        v-if="canAdd"
        color="primary"
        icon="add"
        label="Nouvelle opération"
        no-caps
        class="gt-xs"
        @click="adding = true"
      />
      <q-space />
      <div role="group" aria-label="Période">
        <q-btn
          v-for="p in PERIODS"
          :key="p.days"
          :flat="days !== p.days"
          :unelevated="days === p.days"
          :color="days === p.days ? 'primary' : undefined"
          :aria-pressed="days === p.days"
          :label="p.label"
          no-caps
          dense
          class="q-px-sm"
          @click="choose(p.days)"
        />
      </div>
      <PeriodFields v-if="!days" v-model:from="chosenFrom" v-model:to="chosenTo" />
    </div>

    <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
    <q-spinner v-if="!data && !error" size="2em" />
    <template v-if="data">
      <dl class="figures">
        <FigureCard
          data-testid="card-income"
          label="Entrées"
          :value="data.totals.income"
          :previous="data.previousTotals.income"
        />
        <FigureCard
          data-testid="card-expense"
          label="Dépenses"
          :value="data.totals.expense"
          :previous="data.previousTotals.expense"
          rise-is-bad
        />
        <FigureCard
          data-testid="card-balance"
          label="Solde"
          :value="data.totals.balance"
          :previous="data.previousTotals.balance"
        />
        <FigureCard
          data-testid="card-sales"
          label="Vente Tsena"
          :value="data.venteTsena.total"
          :previous="data.venteTsena.previous"
        />
      </dl>
      <p class="text-grey-7">Règles de calcul provisoires, à confirmer.</p>

      <h2 class="section-title">Évolution par jour</h2>
      <TrendChart :series="data.series" />

      <div class="row q-col-gutter-lg">
        <LastOperations class="col-12 col-md-6" title="Dernières entrées" :rows="data.lastIncome" />
        <LastOperations
          class="col-12 col-md-6"
          title="Dernières dépenses"
          :rows="data.lastExpense"
        />
      </div>
    </template>

    <q-page-sticky v-if="canAdd" position="bottom-left" :offset="[18, 18]" class="lt-sm">
      <q-btn
        fab
        color="primary"
        icon="add"
        aria-label="Nouvelle opération"
        @click="adding = true"
      />
    </q-page-sticky>

    <q-dialog v-model="adding">
      <QuickOperation :categories="categoryStore.categories" :error="addError" :save="add" />
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import PeriodFields from '@/components/PeriodFields.vue';
import FigureCard from './components/FigureCard.vue';
import LastOperations from './components/LastOperations.vue';
import QuickOperation from './components/QuickOperation.vue';
import TrendChart from './components/TrendChart.vue';
import { PERIODS, useDashboardPage } from './composables/pages/useDashboardPage';

const { data, error, days, chosenFrom, chosenTo, choose, canAdd, add, addError, categoryStore } =
  useDashboardPage();
const adding = ref(false);
</script>
