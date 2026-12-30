<template>
  <dl class="figures">
    <div v-for="card in cards" :key="card.label">
      <dt>{{ card.label }}</dt>
      <dd :class="card.color">{{ formatAr(card.value) }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { formatAr } from '@/utils/format';
import type { Journal } from '@/types/journal';

const props = defineProps<{ totals: Journal['totals'] }>();

const cards = computed(() => [
  { label: 'Entrées', value: props.totals.income, color: 'text-positive' },
  { label: 'Sorties', value: props.totals.expense, color: 'text-negative' },
  { label: 'Solde', value: props.totals.balance, color: 'text-primary' },
]);
</script>
