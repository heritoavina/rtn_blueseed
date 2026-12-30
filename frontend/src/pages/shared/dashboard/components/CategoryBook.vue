<template>
  <section class="book" tabindex="0" aria-label="Toutes les rubriques de la journée">
    <div v-for="(leaf, i) in leaves" :key="i" class="leaf">
      <DaySheet
        v-if="i === 0"
        :journal="journal"
        :categories="categories"
        :date="date"
        :query="query"
        :to="query.date ? `/journal/${query.date}` : '/journal'"
      />
      <section v-for="c in leaf" :key="c.id" class="sheet" :aria-label="c.name">
        <h3>
          <router-link :to="{ path: `/categories/${c.id}`, query }">
            {{ c.name }}<q-icon name="arrow_forward" />
          </router-link>
        </h3>
        <table>
          <thead>
            <tr>
              <th>N°</th>
              <th>Libellé</th>
              <th>Montant (Ar)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(o, n) in c.rows" :key="o.id">
              <td>{{ n + 1 }}</td>
              <td>
                {{ o.label }}
                <small v-if="formatQuantity(o)">{{ formatQuantity(o) }}</small>
              </td>
              <td :class="COLORS[o.direction]">
                {{ SIGNS[o.direction].trim() }}{{ formatNumber(o.amount) }}
              </td>
            </tr>
            <tr v-if="!c.rows.length">
              <td colspan="3" class="none">Aucune ligne</td>
            </tr>
          </tbody>
          <tfoot v-if="c.rows.length">
            <tr>
              <td colspan="2">{{ onlyNeutral(c.totals) ? 'Total neutre' : 'Total' }}</td>
              <td>{{ categoryTotal(c.totals) }}</td>
            </tr>
          </tfoot>
        </table>
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import DaySheet from './DaySheet.vue';
import type { Category, Journal } from '@/types/journal';
import { LEAVES } from '@/utils/categories';
import { formatNumber, formatQuantity, SIGNS } from '@/utils/format';
import { categoryTotal, onlyNeutral } from '@/utils/totals';

const props = defineProps<{
  journal: Journal | null;
  date: string;
  categories: Category[];
  query: Record<string, string>;
}>();

const COLORS = { in: 'text-positive', out: 'text-negative', neutral: '' };

function sheet(c: Category) {
  return {
    ...c,
    rows: props.journal?.operations.filter((o) => o.categoryId === c.id) ?? [],
    totals: props.journal?.categoryTotals[c.id],
  };
}

const leaves = computed(() => {
  const known = LEAVES.map((ids) =>
    ids.flatMap((id) => props.categories.filter((c) => c.id === id)),
  );
  // Une rubrique absente de la disposition reste visible, sur la page du bas.
  const others = props.categories.filter((c) => !LEAVES.flat().includes(c.id));
  known[known.length - 1]!.push(...others);
  return known.map((leaf) => leaf.map(sheet));
});
</script>

<style scoped>
.book {
  margin-top: 20px;
  max-height: 86vh;
  padding-bottom: 6px;
  overflow: auto;
  border-radius: 12px;
}
.leaf {
  display: flex;
  gap: 20px;
  width: max-content;
  min-width: 100%;
}
.leaf + .leaf {
  margin-top: 20px;
}
.sheet {
  flex: 1 0 auto;
  width: 340px;
  padding: 20px;
  background: var(--card);
  border: 1px solid var(--rule);
  border-radius: 12px;
}
.sheet :deep(h3) {
  margin: 0 0 10px;
  padding-bottom: 4px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  border-bottom: 2px solid var(--text);
}
/* Tout l'en-tête ouvre la page, pas seulement le mot. */
.sheet :deep(h3 a) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 40px;
  margin: 0 -8px;
  padding: 0 4px 0 8px;
  border-radius: 8px;
}
.sheet :deep(h3 a:hover) {
  background: var(--veil);
  text-decoration: none;
}
.sheet :deep(h3 .q-icon) {
  padding: 5px;
  border-radius: 50%;
  background: var(--veil);
  font-size: 18px;
}
.sheet :deep(h3 a:hover .q-icon) {
  background: var(--ink);
  color: #fff;
}
.sheet :deep(table) {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}
.sheet :deep(:is(th, td)) {
  padding: 7px 8px;
  text-align: left;
  vertical-align: top;
  overflow-wrap: anywhere;
}
.sheet:not(.day) :is(th, td):first-child {
  width: 48px;
}
.sheet :deep(:is(th, td):last-child) {
  width: 122px;
  text-align: right;
}
.sheet :deep(tbody tr:nth-child(odd)) {
  background: var(--paper);
}
.sheet :deep(tfoot td) {
  font-weight: 700;
  border-top: 1px solid var(--text);
}
small {
  display: block;
  font-size: 13px;
  color: var(--stone);
}
.none {
  text-align: left !important;
  width: auto !important;
  color: var(--stone);
}
@media (max-width: 600px) {
  .sheet {
    width: 300px;
    padding: 16px;
  }
}
</style>
