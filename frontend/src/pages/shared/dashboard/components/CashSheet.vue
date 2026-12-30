<!-- Le récapitulatif de fin de page du cahier, jusqu'à « Vola dispo ». -->
<template>
  <section class="sheet cash" aria-label="Vola dispo">
    <h3>
      <router-link :to="to">Journée du {{ formatDate(date) }}</router-link>
    </h3>
    <table>
      <thead>
        <tr>
          <th>Rubrique</th>
          <th>Montant (Ar)</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="[id, name] in CASH_LINES" :key="id">
          <td>{{ name }}</td>
          <td :class="tone(amount(id))">{{ formatSigned(amount(id)) }}</td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td>Vola dispo</td>
          <td>
            <span>{{ formatNumber(journal?.cash.available ?? 0) }}</span>
          </td>
        </tr>
      </tfoot>
    </table>
  </section>
</template>

<script setup lang="ts">
import type { Journal } from '@/types/journal';
import { CASH_LINES } from '@/utils/categories';
import { formatDate, formatNumber, formatSigned } from '@/utils/format';

const props = defineProps<{ journal: Journal | null; date: string; to: string }>();
const amount = (id: string) => props.journal?.cash.lines[id] ?? 0;
const tone = (n: number) => (n > 0 ? 'text-positive' : n < 0 ? 'text-negative' : '');
</script>

<style scoped>
tfoot td {
  padding-top: 12px;
  font-size: 17px;
}
/* Double trait : le total de la page, comme à la main. */
tfoot span {
  display: inline-block;
  padding-bottom: 3px;
  border-bottom: 4px double var(--text);
}
</style>
