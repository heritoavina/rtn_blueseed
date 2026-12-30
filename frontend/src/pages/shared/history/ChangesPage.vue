<template>
  <HistoryFrame :error="error" :loading="!changes && !error">
    <template #tools>
      <p>Lignes modifiées ou supprimées après leur enregistrement.</p>
      <PeriodFields v-model:from="from" v-model:to="to" />
    </template>

    <ul v-if="changes">
      <li v-for="c in changes" :key="c.id">
        <time>
          <strong>{{ formatDate(c.date) }}</strong>
          {{ formatTime(c.at) }}
        </time>
        <div>
          <p>
            <strong>{{ c.author }}</strong>
            {{ c.action === 'delete' ? 'a supprimé' : 'a modifié' }}
            <strong>{{ c.before.label }}</strong> dans {{ category(c.before.categoryId) }}
          </p>
          <p v-if="c.action === 'delete'" class="removed">
            {{ formatAr(c.before.amount) }}
            <template v-if="formatQuantity(c.before)">, {{ formatQuantity(c.before) }}</template>
          </p>
          <p v-for="d in differences(c)" :key="d.name">
            {{ d.name }} : <del>{{ d.old }}</del> devient <ins>{{ d.now }}</ins>
          </p>
        </div>
      </li>
      <li v-if="!changes.length" class="none">Aucune modification sur cette période.</li>
    </ul>
  </HistoryFrame>
</template>

<script setup lang="ts">
import PeriodFields from '@/components/PeriodFields.vue';
import { formatAr, formatDate, formatQuantity, formatTime } from '@/utils/format';
import HistoryFrame from './components/HistoryFrame.vue';
import { useChangesPage } from './composables/pages/useChangesPage';

const { from, to, changes, category, differences, error } = useChangesPage();
</script>

<style scoped>
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  display: grid;
  grid-template-columns: 130px 1fr;
  gap: 16px;
  padding: 16px 24px;
  border-top: 1px solid var(--rule);
}
li p {
  margin: 0;
}
time {
  color: var(--stone);
}
time strong {
  display: block;
  color: var(--text);
}
del,
.removed {
  color: #b3261e;
}
ins {
  color: #17683f;
  font-weight: 600;
  text-decoration: none;
}
.none {
  display: block;
  color: var(--stone);
}
@media (max-width: 600px) {
  li {
    grid-template-columns: 1fr;
    gap: 4px;
    padding: 14px 16px;
  }
  time strong {
    display: inline;
  }
}
</style>
