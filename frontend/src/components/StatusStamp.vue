<template>
  <span class="badge" :class="status">{{ LABELS[status] }}</span>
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
.badge {
  display: inline-block;
  padding: 1px 9px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
}
.open {
  background: #d7ebfa;
  color: #1c4f82;
}
.validated {
  background: #d4edda;
  color: #155724;
}
.locked {
  background: #e9ecef;
  color: #495057;
}
</style>
