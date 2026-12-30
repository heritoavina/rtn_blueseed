<!-- Première carte : le total de chaque rubrique, puis leur somme, le solde de la journée. -->
<template>
  <section class="sheet day" aria-label="Solde de la journée">
    <h3>
      <router-link :to="to">
        Journée du {{ formatDate(date) }}<q-icon name="arrow_forward" />
      </router-link>
    </h3>
    <table>
      <thead>
        <tr>
          <th>Rubrique</th>
          <th>Montant (Ar)</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="{ id, name, totals } in rows" :key="id">
          <td>
            <router-link :to="{ path: `/categories/${id}`, query }">{{ name }}</router-link>
          </td>
          <td>
            <span v-if="!onlyNeutral(totals)" :class="tone(totals?.balance ?? 0)">{{
              formatSigned(totals?.balance ?? 0)
            }}</span>
            <!-- Neutre : le montant se voit, mais ne change pas le solde. -->
            <small v-if="totals?.neutral">{{ formatNumber(totals.neutral) }} non compté</small>
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td>Solde</td>
          <td>
            <span>{{ formatSigned(journal?.totals.balance ?? 0) }}</span>
          </td>
        </tr>
      </tfoot>
    </table>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Category, Journal } from '@/types/journal';
import { formatDate, formatNumber, formatSigned } from '@/utils/format';
import { onlyNeutral } from '@/utils/totals';

const props = defineProps<{
  journal: Journal | null;
  categories: Category[];
  date: string;
  to: string;
  query: Record<string, string>;
}>();
const rows = computed(() =>
  props.categories.map((c) => ({ ...c, totals: props.journal?.categoryTotals[c.id] })),
);
const tone = (n: number) => (n > 0 ? 'text-positive' : n < 0 ? 'text-negative' : '');
</script>

<style scoped>
/* Toute la ligne ouvre la rubrique. */
tbody tr {
  position: relative;
}
tbody tr:hover {
  background: var(--veil) !important;
}
tbody a {
  color: var(--text);
}
tbody a::after {
  position: absolute;
  inset: 0;
  content: '';
}
tbody td {
  padding-top: 5px !important;
  padding-bottom: 5px !important;
}
small {
  display: block;
  font-size: 13px;
  color: var(--stone);
}
tfoot td {
  padding-top: 12px !important;
  font-size: 17px;
}
/* Double trait : le total de la page, comme à la main. */
tfoot span {
  display: inline-block;
  padding-bottom: 3px;
  border-bottom: 4px double var(--text);
}
</style>
