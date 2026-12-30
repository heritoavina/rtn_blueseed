<template>
  <div>
    <dt>{{ label }}</dt>
    <dd>{{ formatAr(value) }}</dd>
    <p v-if="variation !== null" class="q-ma-none" :class="color">
      {{ variation > 0 ? '↑ +' : variation < 0 ? '↓ ' : '' }}{{ variation }} % sur la période
      précédente
    </p>
    <p v-else class="q-ma-none text-grey-7">Rien sur la période précédente</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { formatAr } from '@/utils/format';

const props = defineProps<{
  label: string;
  value: number;
  previous: number;
  /** Une hausse des dépenses est une mauvaise nouvelle. */
  riseIsBad?: boolean;
}>();

const variation = computed(() =>
  props.previous
    ? Math.round(((props.value - props.previous) / Math.abs(props.previous)) * 100)
    : null,
);
const color = computed(() => {
  if (!variation.value) return 'text-grey-7';
  return variation.value > 0 !== !!props.riseIsBad ? 'text-positive' : 'text-negative';
});
</script>
