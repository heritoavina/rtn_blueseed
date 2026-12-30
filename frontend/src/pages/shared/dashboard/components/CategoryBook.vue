<template>
  <section class="book" tabindex="0" aria-label="Toutes les rubriques de la journée">
    <div v-for="(leaf, i) in leaves" :key="i" class="leaf">
      <section v-for="c in leaf" :key="c.id" class="sheet" :aria-label="c.name">
        <h3>
          <router-link :to="{ path: `/categories/${c.id}`, query }">{{ c.name }}</router-link>
        </h3>
        <table>
          <thead>
            <tr>
              <th>N°</th>
              <th>Libellé</th>
              <th>Chiffre</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(o, n) in c.rows" :key="o.id">
              <td>{{ n + 1 }}</td>
              <td>{{ o.label }}</td>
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
              <td colspan="2">Total</td>
              <td>{{ formatNumber(c.total) }}</td>
            </tr>
          </tfoot>
        </table>
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Category, Journal } from '@/types/journal';
import { LEAVES } from '@/utils/categories';
import { formatNumber, SIGNS } from '@/utils/format';

const props = defineProps<{
  journal: Journal | null;
  categories: Category[];
  query: Record<string, string>;
}>();

const COLORS = { in: 'text-positive', out: 'text-negative', neutral: '' };

function sheet(c: Category) {
  const t = props.journal?.categoryTotals[c.id];
  return {
    ...c,
    rows: props.journal?.operations.filter((o) => o.categoryId === c.id) ?? [],
    // Total calculé par le serveur : somme des lignes, quelle que soit leur étiquette.
    total: t ? t.income + t.expense + t.neutral : 0,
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
h3 {
  margin: 0 0 10px;
  padding-bottom: 4px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  border-bottom: 2px solid var(--text);
}
table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}
th,
td {
  padding: 7px 8px;
  text-align: left;
  vertical-align: top;
  overflow-wrap: anywhere;
}
th:first-child,
td:first-child {
  width: 48px;
}
th:last-child,
td:last-child {
  width: 122px;
  text-align: right;
}
tbody tr:nth-child(odd) {
  background: var(--paper);
}
tfoot td {
  font-weight: 700;
  border-top: 1px solid var(--text);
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
