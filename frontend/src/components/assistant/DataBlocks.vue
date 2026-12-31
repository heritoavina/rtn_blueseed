<template>
  <section v-for="(block, i) in blocks" :key="i" class="q-mb-sm" :aria-label="block.title">
    <div class="text-caption text-grey-7">{{ block.title }}</div>
    <div class="row q-col-gutter-xs">
      <div v-for="f in FIGURES" :key="f.key" class="col-4">
        <q-card flat bordered class="q-pa-xs">
          <div class="text-caption text-grey-7">{{ f.label }}</div>
          <div class="text-weight-bold">{{ formatNumber(block.totals[f.key]) }}</div>
        </q-card>
      </div>
    </div>

    <template v-if="block.rows.length">
      <!-- shortcut: barres en CSS ; une vraie courbe si le besoin de lire une tendance se confirme. -->
      <div v-if="block.rows.length > 1" class="q-mt-sm" aria-hidden="true">
        <div v-for="row in block.rows" :key="row.label" class="row items-center no-wrap">
          <div class="col-4 text-caption ellipsis">{{ row.label }}</div>
          <div class="col">
            <div class="barre bg-primary" :style="{ width: width(block, row.income) }" />
            <div class="barre bg-negative" :style="{ width: width(block, row.expense) }" />
          </div>
        </div>
        <div class="text-caption text-grey-7">Violet : entrées. Rouge : dépenses.</div>
      </div>

      <table class="q-mt-sm">
        <thead>
          <tr>
            <th v-for="c in COLUMNS" :key="c.key" :aria-sort="ariaSort(c.key)">
              <button type="button" @click="sortBy(c.key)">{{ c.label }}</button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in sorted(block)" :key="row.label">
            <td>{{ row.label }}</td>
            <td v-for="f in FIGURES" :key="f.key">{{ formatNumber(row[f.key]) }}</td>
          </tr>
        </tbody>
      </table>
      <q-btn
        flat
        dense
        no-caps
        size="sm"
        icon="download"
        label="Exporter (CSV)"
        @click="save(block)"
      />
    </template>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { DataBlock } from '@/services/assistant';
import { downloadCsv } from '@/utils/csv';
import { formatNumber } from '@/utils/format';

defineProps<{ blocks: DataBlock[] }>();

const FIGURES = [
  { key: 'income', label: 'Entrées' },
  { key: 'expense', label: 'Dépenses' },
  { key: 'balance', label: 'Solde' },
] as const;
const COLUMNS = [{ key: 'label', label: 'Libellé' }, ...FIGURES] as const;

type Key = (typeof COLUMNS)[number]['key'];
type Row = DataBlock['rows'][number];

const sort = ref<{ key: Key; up: boolean } | null>(null);
function sortBy(key: Key) {
  sort.value = { key, up: sort.value?.key === key ? !sort.value.up : true };
}
const ariaSort = (key: Key) =>
  sort.value?.key === key ? (sort.value.up ? 'ascending' : 'descending') : undefined;

function sorted(block: DataBlock) {
  const by = sort.value;
  if (!by) return block.rows;
  const compare = (a: Row, b: Row) =>
    by.key === 'label' ? a.label.localeCompare(b.label, 'fr') : a[by.key] - b[by.key];
  return [...block.rows].sort((a, b) => (by.up ? compare(a, b) : compare(b, a)));
}

const width = (block: DataBlock, value: number) =>
  `${(100 * value) / Math.max(1, ...block.rows.flatMap((r) => [r.income, r.expense]))}%`;

function save(block: DataBlock) {
  downloadCsv('assistant.csv', [
    COLUMNS.map((c) => c.label),
    ...sorted(block).map((r) => [r.label, r.income, r.expense, r.balance]),
  ]);
}
</script>

<style scoped>
.barre {
  height: 6px;
  margin: 1px 0;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
}
th,
td {
  border: 1px solid rgb(0 0 0 / 12%);
  padding: 4px 6px;
  text-align: right;
}
th:first-child,
td:first-child {
  text-align: left;
}
th button {
  border: 0;
  background: none;
  padding: 0;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
</style>
