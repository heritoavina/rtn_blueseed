<template>
  <section class="panel day-card">
    <h2 class="section-title">Journée du {{ shownDate }}</h2>
    <q-spinner v-if="loading" size="2em" />
    <JournalTotals v-else-if="journal?.operations.length" wide :totals="journal.totals" />
    <p v-else>Aucune ligne saisie pour cette journée.</p>
  </section>
</template>

<script setup lang="ts">
import type { Journal } from '@/types/journal';
import JournalTotals from '../../journal/components/JournalTotals.vue';

defineProps<{ shownDate: string; journal: Journal | null; loading: boolean }>();
</script>

<style scoped>
.day-card {
  margin-bottom: 20px;
  padding: 20px;
}
h2 {
  margin-bottom: 12px;
}
p {
  margin: 0;
  color: var(--stone);
}
</style>
