<!-- Le total de chaque rubrique de la journée. Toute la ligne ouvre la rubrique. -->
<template>
  <section class="panel rubrics no-print">
    <h2 class="section-title">Total de chaque rubrique</h2>
    <table class="sums">
      <thead>
        <tr>
          <th>Rubrique</th>
          <th class="lines">Lignes</th>
          <th>Entrées</th>
          <th>Sorties</th>
          <th>Solde</th>
          <th class="go"><span class="tw:sr-only">Ouvrir</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="{ id, name, t } in rows" :key="id" :class="{ blank: !t }">
          <td>
            <router-link class="row-link" :to="{ path: `/categories/${id}`, query }">{{
              name
            }}</router-link>
          </td>
          <td class="lines">{{ t?.count ?? 0 }}</td>
          <AmountCells :t="t" />
          <td class="go"><q-icon name="chevron_right" size="20px" /></td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AmountCells from '@/components/AmountCells.vue';
import type { Category, Journal } from '@/types/journal';

const props = defineProps<{
  journal: Journal;
  categories: Category[];
  query: Record<string, string>;
}>();
const rows = computed(() =>
  props.categories.map((c) => ({ ...c, t: props.journal.categoryTotals[c.id] })),
);
</script>

<style scoped>
.rubrics {
  margin-top: 20px;
  overflow: hidden;
}
h2 {
  padding: 20px 24px 12px;
}
.blank :deep(:is(a, td, strong)) {
  color: var(--stone);
  font-weight: 500;
}
@media (max-width: 600px) {
  .lines {
    display: none;
  }
}
</style>
