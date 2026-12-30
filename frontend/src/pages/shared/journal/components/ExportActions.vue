<template>
  <div class="exports">
    <q-btn outline color="primary" icon="print" label="Imprimer / PDF" no-caps @click="print" />
    <q-btn
      outline
      color="primary"
      icon="download"
      label="Exporter en CSV"
      no-caps
      @click="exportCsv"
    />
  </div>
</template>

<script setup lang="ts">
import type { Category, Journal } from '@/types/journal';
import { downloadOperations } from '@/utils/operations-csv';

const props = defineProps<{ journal: Journal; categories: Category[] }>();

// Le PDF passe par « Enregistrer en PDF » de la fenêtre d'impression du navigateur.
const print = () => window.print();

const exportCsv = () =>
  downloadOperations(
    `journee-${props.journal.date}.csv`,
    props.journal.operations.map((o) => ({ ...o, date: props.journal.date })),
    props.categories,
  );
</script>

<style scoped>
.exports {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.exports > .q-btn {
  flex: 1 1 auto;
}
</style>
