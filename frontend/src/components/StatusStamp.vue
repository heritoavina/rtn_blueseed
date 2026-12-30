<template>
  <span class="badge" :class="status">{{
    short && status === 'locked' ? 'Non validée' : LABELS[status]
  }}</span>
</template>

<script setup lang="ts">
import type { JournalStatus } from '@/types/journal';

defineProps<{ status: JournalStatus; short?: boolean }>();

const LABELS = {
  open: 'Brouillon',
  validated: 'Validée',
  locked: 'Verrouillée, non validée',
};
</script>

<style scoped>
.badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
}
.open {
  background: #fce4da;
  color: #8a3a1a;
}
.validated {
  background: #e3f3e9;
  color: #17683f;
}
.locked {
  background: var(--rule);
  color: #4a4b57;
}
</style>
