<template>
  <div ref="box" class="chart">
    <svg
      :viewBox="`0 0 ${width} ${H}`"
      role="img"
      aria-label="Courbe des entrées et des sorties par jour"
      @pointermove="hover"
      @pointerdown="hover"
      @pointerleave="active = null"
    >
      <g v-for="t in ticks" :key="t.y">
        <line :x1="L" :x2="width - R" :y1="t.y" :y2="t.y" class="grid" />
        <text :x="L - 8" :y="t.y + 4" text-anchor="end">{{ t.label }}</text>
      </g>
      <text v-for="d in days" :key="d.x" :x="d.x" :y="H - 6" :text-anchor="d.anchor">
        {{ d.label }}
      </text>
      <g v-for="s in lines" :key="s.key" :stroke="s.color">
        <path :d="s.path" fill="none" stroke-width="2.5" />
        <template v-if="points.length <= 31">
          <circle v-for="(p, i) in s.dots" :key="i" :cx="p[0]" :cy="p[1]" r="4" :fill="s.color" />
        </template>
      </g>
      <text v-if="points.length < 2" :x="width / 2" :y="H / 2 - 10" text-anchor="middle">
        {{
          points.length
            ? 'La courbe se trace à partir de deux jours saisis'
            : 'Aucune entrée ni sortie sur cette période'
        }}
      </text>
      <line v-if="active" :x1="active.x" :x2="active.x" :y1="T" :y2="H - B" class="cursor" />
    </svg>
    <div v-if="active" class="tip" :style="{ left: `${tipLeft}px` }">
      {{ short(active.date) }}<br />
      Entrées : {{ formatNumber(active.income) }}<br />
      Sorties : {{ formatNumber(active.expense) }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useTemplateRef } from 'vue';
import type { DayRow } from '@/types/report';
import { addDays, formatNumber } from '@/utils/format';

const props = defineProps<{ series: DayRow[]; from: string; span: number }>();

const H = 240;
const L = 54;
const R = 14;
const T = 14;
const B = 30;

const box = useTemplateRef('box');
const width = ref(800);
let observer: ResizeObserver | undefined;
onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    // Au prochain affichage : changer la largeur ici relancerait l'observation en boucle.
    const next = entry?.contentRect.width;
    if (next) requestAnimationFrame(() => (width.value = next));
  });
  observer.observe(box.value!);
});
onUnmounted(() => observer?.disconnect());

const x = (offset: number) => L + ((width.value - L - R) * offset) / (props.span - 1);
const short = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

/** Seuls les jours saisis sont tracés. */
const points = computed(() =>
  props.series
    .filter((d) => d.count > 0)
    .map((d) => ({
      date: d.date,
      income: d.income,
      expense: d.expense,
      x: x((Date.parse(d.date) - Date.parse(props.from)) / 86_400_000),
    })),
);

/** Graduations rondes : 1, 2, 2,5 ou 5 fois une puissance de dix. */
const scale = computed(() => {
  const high = Math.max(0, ...points.value.flatMap((p) => [p.income, p.expense]));
  const raw = (high || 4) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(1, [1, 2, 2.5, 5, 10].find((k) => k * power >= raw)! * power);
  return { step, max: Math.max(step, Math.ceil(high / step) * step) };
});
const y = (value: number) => T + (H - T - B) * (1 - value / scale.value.max);

const ticks = computed(() => {
  if (!points.value.length) return [];
  const { step, max } = scale.value;
  return Array.from({ length: Math.round(max / step) + 1 }, (_, i) => ({
    y: y(i * step),
    label: (i * step).toLocaleString('fr-FR', { notation: 'compact', maximumFractionDigits: 1 }),
  }));
});

const days = computed(() => {
  const count = Math.min(props.span, width.value < 500 ? 3 : 6);
  return Array.from({ length: count }, (_, i) => {
    const offset = Math.round(((props.span - 1) * i) / (count - 1));
    return {
      x: x(offset),
      label: short(addDays(props.from, offset)),
      anchor: i === 0 ? 'start' : i === count - 1 ? 'end' : 'middle',
    };
  });
});

/** Courbe lissée monotone : elle ne dépasse jamais les valeurs réelles. */
function curve(p: [number, number][]) {
  if (p.length < 2) return '';
  const n = p.length;
  const slope = p.slice(1).map((q, i) => (q[1] - p[i]![1]) / (q[0] - p[i]![0]));
  const tangent = p.map((_, i) => {
    if (i === 0) return slope[0]!;
    if (i === n - 1) return slope[n - 2]!;
    const [a, b] = [slope[i - 1]!, slope[i]!];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  let d = `M${p[0]!.join()}`;
  for (let i = 0; i < n - 1; i++) {
    const [a, b] = [p[i]!, p[i + 1]!];
    const h = (b[0] - a[0]) / 3;
    d += `C${a[0] + h},${a[1] + tangent[i]! * h} ${b[0] - h},${b[1] - tangent[i + 1]! * h} ${b.join()}`;
  }
  return d;
}

const lines = computed(() =>
  [
    { key: 'expense' as const, color: 'var(--coral)' },
    { key: 'income' as const, color: 'var(--ink)' },
  ].map((s) => {
    const dots = points.value.map((p): [number, number] => [p.x, y(p[s.key])]);
    return { ...s, dots, path: curve(dots) };
  }),
);

const active = ref<(typeof points.value)[number] | null>(null);
const tipLeft = computed(() => {
  const at = active.value?.x ?? 0;
  return at > width.value - 200 ? Math.max(0, at - 188) : at + 12;
});
function hover(event: PointerEvent) {
  const at = event.clientX - box.value!.getBoundingClientRect().left;
  active.value = points.value.reduce<(typeof points.value)[number] | null>(
    (best, p) => (!best || Math.abs(p.x - at) < Math.abs(best.x - at) ? p : best),
    null,
  );
}
</script>

<style scoped>
.chart {
  position: relative;
}
svg {
  display: block;
  width: 100%;
  height: 240px;
  touch-action: pan-y;
}
text {
  font-size: 13px;
  fill: var(--stone);
  stroke: none;
}
.grid {
  stroke: var(--rule);
}
.cursor {
  stroke: #8d93b8;
}
circle {
  stroke: var(--card);
  stroke-width: 1.5;
}
.tip {
  position: absolute;
  top: 4px;
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--text);
  color: #fff;
  font-size: 13px;
  white-space: nowrap;
  pointer-events: none;
}
</style>
