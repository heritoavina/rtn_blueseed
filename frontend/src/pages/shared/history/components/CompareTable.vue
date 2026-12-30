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
            {{ categoryTotal(d.categoryTotals[c.id]) }} Ar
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
import type { Category } from '@/types/journal';
import type { Comparison } from '@/types/report';
import { formatAr, formatDate } from '@/utils/format';
import { categoryTotal } from '@/utils/totals';

defineProps<{ days: Comparison['days']; categories: Category[] }>();

const LINES = [
  { key: 'income', label: 'Entrées' },
  { key: 'expense', label: 'Sorties' },
  { key: 'balance', label: 'Solde' },
] as const;
</script>
