<template>
  <div class="scroll-x">
    <table class="ledger">
      <thead>
        <tr>
          <th>Rubrique</th>
          <th v-for="d in days" :key="d.date" class="num">{{ formatDate(d.date) }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in categories" :key="c.id">
          <td>{{ c.name }}</td>
          <td v-for="d in days" :key="d.date" class="num">
            {{ formatAr(amount(d.categoryTotals[c.id])) }}
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr v-for="line in LINES" :key="line.key">
          <td>{{ line.label }}</td>
          <td v-for="d in days" :key="d.date" class="num">{{ formatAr(d.totals[line.key]) }}</td>
        </tr>
      </tfoot>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { Category, Totals } from '@/types/journal';
import type { Comparison } from '@/types/report';
import { formatAr, formatDate } from '@/utils/format';

defineProps<{ days: Comparison['days']; categories: Category[] }>();

const LINES = [
  { key: 'income', label: 'Entrées' },
  { key: 'expense', label: 'Sorties' },
  { key: 'balance', label: 'Solde' },
] as const;
const amount = (t?: Totals) => (t ? t.income + t.expense + t.neutral : 0);
</script>
