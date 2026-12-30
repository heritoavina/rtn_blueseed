<template>
  <q-page class="column-page">
    <div class="page-head">
      <PageTitle>Historique</PageTitle>
      <q-btn
        color="primary"
        label="Comparer"
        no-caps
        :disable="selected.length < 2 || selected.length > 5"
        @click="compare"
      />
      <span class="text-grey-7">Cochez de 2 à 5 journées.</span>
      <q-space />
      <PeriodFields v-model:from="from" v-model:to="to" />
    </div>
    <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
    <q-spinner v-if="!days && !error" size="2em" />

    <div v-else-if="days" class="scroll-x">
      <table class="ledger">
        <thead>
          <tr>
            <th />
            <th>Date</th>
            <th>État</th>
            <th class="num">Entrées</th>
            <th class="num">Sorties</th>
            <th class="num">Solde</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in days" :key="d.date">
            <td>
              <q-checkbox
                v-model="selected"
                :val="d.date"
                dense
                :aria-label="`Choisir le ${formatDate(d.date)}`"
              />
            </td>
            <td>
              <router-link :to="`/journal/${d.date}`">{{ formatDate(d.date) }}</router-link>
            </td>
            <td><StatusStamp :status="d.status" /></td>
            <td class="num">{{ formatAr(d.income) }}</td>
            <td class="num">{{ formatAr(d.expense) }}</td>
            <td class="num">{{ formatAr(d.balance) }}</td>
          </tr>
          <tr v-if="!days.length">
            <td colspan="6">Aucune journée sur cette période.</td>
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
          <q-btn v-close-popup flat label="Fermer" no-caps />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import PageTitle from '@/components/PageTitle.vue';
import PeriodFields from '@/components/PeriodFields.vue';
import StatusStamp from '@/components/StatusStamp.vue';
import { formatAr, formatDate } from '@/utils/format';
import CompareTable from './components/CompareTable.vue';
import { useHistoryPage } from './composables/pages/useHistoryPage';

const { categoryStore, from, to, days, selected, comparison, compare, error } = useHistoryPage();
</script>
