<template>
  <dl class="tw:grid tw:grid-cols-1 tw:gap-2 tw:sm:grid-cols-3">
    <q-card v-for="card in cards" :key="card.label" flat bordered class="q-pa-md">
      <dt>{{ card.label }}</dt>
      <dd class="text-h6 tw:m-0">{{ card.value.toLocaleString('fr-FR') }} Ar</dd>
    </q-card>
  </dl>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Journal } from '@/types/journal';

const props = defineProps<{ totals: Journal['totals'] }>();

const cards = computed(() => [
  { label: 'Entrées', value: props.totals.income },
  { label: 'Sorties', value: props.totals.expense },
  { label: 'Solde', value: props.totals.balance },
]);
</script>
