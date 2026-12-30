<!-- Arrêté de caisse : une addition de cahier, solde souligné d'un double trait. -->
<template>
  <dl class="closing" :class="{ wide }">
    <div>
      <dt>Entrées</dt>
      <dd class="text-positive">+{{ formatNumber(totals.income) }}</dd>
    </div>
    <div>
      <dt>Sorties</dt>
      <dd class="text-negative">−{{ formatNumber(totals.expense) }}</dd>
    </div>
    <div class="balance">
      <dt>Solde</dt>
      <dd>{{ formatAr(totals.balance) }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import type { Journal } from '@/types/journal';
import { formatAr, formatNumber } from '@/utils/format';

// « wide » : les trois montants côte à côte, pour le tableau de bord.
defineProps<{ totals: Journal['totals']; wide?: boolean }>();
</script>

<style scoped>
.closing {
  margin: 0;
}
.closing > div {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 24px;
  padding: 10px 0;
}
dt {
  color: var(--stone);
}
dd {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  white-space: nowrap;
}
.closing > .balance {
  margin-top: 6px;
  padding-top: 16px;
  border-top: 1px solid var(--text);
}
.balance dt {
  font-size: 17px;
  font-weight: 700;
  color: var(--text);
}
.balance dd {
  padding-bottom: 4px;
  font-size: 30px;
  font-weight: 700;
  line-height: 1.2;
  border-bottom: 4px double var(--text);
}
@media (max-width: 600px) {
  .balance dd {
    font-size: 24px;
  }
}
@media (min-width: 601px) {
  .wide {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: end;
    gap: 24px;
  }
  .closing.wide > div {
    display: block;
    margin: 0;
    padding: 0;
    border: 0;
  }
  .wide dd {
    display: table;
    font-size: 24px;
    line-height: 1.2;
  }
  .wide .balance dd {
    font-size: 30px;
  }
}
</style>
