<template>
  <span class="stamp" :class="status">{{ LABELS[status] }}</span>
</template>

<script setup lang="ts">
import type { JournalStatus } from '@/types/journal';

defineProps<{ status: JournalStatus }>();

const LABELS = {
  open: 'Brouillon',
  validated: 'Validée',
  locked: 'Verrouillée, non validée',
};
</script>

<style scoped>
.stamp {
  display: inline-block;
  padding: 1px 10px;
  border: 4px double currentColor;
  border-radius: 4px;
  transform: rotate(-4deg);
  font: 800 16px var(--title);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  background: #fff;
}
.open {
  color: var(--ink);
}
.validated {
  color: #166534;
}
.locked {
  color: #4b5563;
}
</style>
