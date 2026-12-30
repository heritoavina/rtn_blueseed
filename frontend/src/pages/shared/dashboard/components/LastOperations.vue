<template>
  <section>
    <h2 class="section-title">{{ title }}</h2>
    <div class="scroll-x">
      <table class="ledger">
        <thead>
          <tr>
            <th>Date</th>
            <th>Libellé</th>
            <th class="num">Montant</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="o in rows" :key="o.id">
            <td>
              <router-link :to="`/journal/${o.date}`">{{ formatDate(o.date) }}</router-link>
            </td>
            <td>{{ o.label }}</td>
            <td class="num">{{ formatAr(o.amount) }}</td>
          </tr>
          <tr v-if="!rows.length">
            <td colspan="3">Aucune ligne sur cette période.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { OperationRow } from '@/types/report';
import { formatAr, formatDate } from '@/utils/format';

defineProps<{ title: string; rows: OperationRow[] }>();
</script>
