<template>
  <q-page class="column-page">
    <PageTitle>Tableau de bord</PageTitle>
    <p v-if="error" class="text-negative" role="alert">{{ error }}</p>

    <DayCard :shown-date="shownDate" :journal="journal" :loading="loading" />

    <section class="panel trend">
      <div class="head">
        <h2 class="section-title">Tendance</h2>
        <div class="key">
          <span><i class="income" />Entrées</span>
          <span><i class="expense" />Sorties</span>
        </div>
        <div>
          <q-btn
            v-for="n in SPANS"
            :key="n"
            flat
            no-caps
            :color="span === n ? 'primary' : 'secondary'"
            :class="{ chosen: span === n }"
            :aria-pressed="span === n"
            :label="`${n} jours`"
            @click="span = n"
          />
        </div>
      </div>
      <TrendChart v-if="trend" :series="trend.series" :from="from" :span="span" />
      <q-spinner v-else size="2em" />
      <p class="note">
        Toutes les lignes Entrée et Sortie ; les lignes Neutre ne sont pas comptées.
      </p>
    </section>

    <CategoryBook
      :journal="journal"
      :categories="categoryStore.categories"
      :query="requested ? { date: requested } : {}"
    />
  </q-page>
</template>

<script setup lang="ts">
import PageTitle from '@/components/PageTitle.vue';
import CategoryBook from './components/CategoryBook.vue';
import DayCard from './components/DayCard.vue';
import TrendChart from './components/TrendChart.vue';
import { SPANS, useDashboardPage } from './composables/pages/useDashboardPage';

const { categoryStore, journal, loading, shownDate, requested, from, span, trend, error } =
  useDashboardPage();
</script>

<style scoped>
.trend {
  padding: 20px;
}
.note {
  margin: 12px 0 0;
  font-size: 14px;
  color: var(--stone);
}
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.head h2 {
  flex: 1 1 120px;
}
.chosen {
  background: var(--veil);
}
.key {
  display: flex;
  gap: 20px;
  font-size: 14px;
}
.key span {
  display: flex;
  align-items: center;
  gap: 8px;
}
.key i {
  width: 18px;
  height: 3px;
  border-radius: 2px;
}
.income {
  background: var(--ink);
}
.expense {
  background: var(--coral);
}
</style>
