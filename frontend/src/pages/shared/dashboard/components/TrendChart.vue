<template>
  <figure class="q-ma-none q-mb-lg">
    <svg viewBox="0 0 960 240" width="100%" role="img" aria-label="Entrées et dépenses par jour">
      <g v-for="t in ticks" :key="t.y">
        <line x1="90" x2="950" :y1="t.y" :y2="t.y" stroke="#c9d6ee" />
        <text x="82" :y="t.y + 4" text-anchor="end">{{ t.label }}</text>
      </g>
      <g v-for="s in lines" :key="s.key" :stroke="s.color" :fill="s.color">
        <polyline :points="s.points" fill="none" stroke-width="2.5" :stroke-dasharray="s.dash" />
        <template v-if="series.length <= 31">
          <circle v-for="(p, i) in s.dots" :key="i" :cx="p.x" :cy="p.y" r="3" />
        </template>
      </g>
      <template v-if="series.length">
        <text x="90" y="232">{{ formatDate(series[0]!.date) }}</text>
        <text x="950" y="232" text-anchor="end">{{ formatDate(series.at(-1)!.date) }}</text>
      </template>
    </svg>
    <figcaption class="row q-gutter-md">
      <span class="text-positive">Trait plein : entrées</span>
      <span class="text-negative">Pointillés : dépenses</span>
    </figcaption>
  </figure>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { DayRow } from '@/types/report';
import { formatDate, formatNumber } from '@/utils/format';

const props = defineProps<{ series: DayRow[] }>();

const max = computed(() => Math.max(1, ...props.series.flatMap((d) => [d.income, d.expense])));
const y = (value: number) => 205 - (value / max.value) * 190;
const x = (i: number) =>
  props.series.length < 2 ? 520 : 90 + (i * 860) / (props.series.length - 1);

const ticks = computed(() =>
  [0, 0.5, 1].map((f) => ({
    y: y(max.value * f),
    label: formatNumber(Math.round(max.value * f)),
  })),
);

const lines = computed(() =>
  [
    { key: 'income' as const, color: '#166534', dash: undefined },
    { key: 'expense' as const, color: '#b91c1c', dash: '7 5' },
  ].map((s) => {
    const dots = props.series.map((d, i) => ({ x: x(i), y: y(d[s.key]) }));
    return { ...s, dots, points: dots.map((p) => `${p.x},${p.y}`).join(' ') };
  }),
);
</script>

<style scoped>
text {
  font-size: 13px;
  fill: #5b6579;
  stroke: none;
}
</style>
