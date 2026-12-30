<!-- Entrées, sorties, solde : les trois mêmes cases dans tous les tableaux de totaux. -->
<template>
  <td :class="{ 'text-positive': t?.income }">
    {{ t?.income ? `+${formatNumber(t.income)}` : '0' }}
  </td>
  <td :class="{ 'text-negative': t?.expense }">
    {{ t?.expense ? `−${formatNumber(t.expense)}` : '0' }}
  </td>
  <td>
    <strong>{{ formatSigned(t?.balance ?? 0) }}</strong>
    <small v-if="t?.neutral">{{ formatNumber(t.neutral) }} non compté</small>
  </td>
</template>

<script setup lang="ts">
import type { Totals } from '@/types/journal';
import { formatNumber, formatSigned } from '@/utils/format';

defineProps<{ t: Totals | undefined }>();
</script>
