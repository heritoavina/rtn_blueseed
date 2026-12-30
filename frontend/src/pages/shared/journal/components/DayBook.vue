<template>
  <section class="print-only">
    <h1 class="page-title">Livre du {{ formatDate(journal.date) }}</h1>
    <JournalTotals :totals="journal.totals" />
    <template v-for="g in groups" :key="g.id">
      <h2 class="section-title">{{ g.name }}</h2>
      <table class="ledger q-mb-md">
        <tbody>
          <tr v-for="o in g.operations" :key="o.id">
            <td>{{ o.label }}</td>
            <td>{{ formatQuantity(o) }}</td>
            <td>{{ o.note }}</td>
            <td class="num">{{ SIGNS[o.direction] }}{{ formatAr(o.amount) }}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3">{{ onlyNeutral(g.totals) ? 'Total neutre' : 'Total' }}</td>
            <td class="num">{{ categoryTotal(g.totals) }} Ar</td>
          </tr>
        </tfoot>
      </table>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Category, Journal } from '@/types/journal';
import { formatAr, formatDate, formatQuantity, SIGNS } from '@/utils/format';
import { categoryTotal, onlyNeutral } from '@/utils/totals';
import JournalTotals from './JournalTotals.vue';

const props = defineProps<{ journal: Journal; categories: Category[] }>();

const groups = computed(() =>
  props.categories
    .map((c) => ({
      ...c,
      totals: props.journal.categoryTotals[c.id],
      operations: props.journal.operations.filter((o) => o.categoryId === c.id),
    }))
    .filter((g) => g.operations.length),
);
</script>
