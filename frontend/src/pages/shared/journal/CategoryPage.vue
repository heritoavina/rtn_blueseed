<template>
  <q-page padding>
    <q-spinner v-if="categoriesLoading" size="2em" />
    <p v-else-if="!category">Rubrique inconnue.</p>
    <template v-else>
      <div class="page-head">
        <h1 class="page-title">{{ category.name }}</h1>
        <q-btn
          v-if="journal && !readOnly"
          color="primary"
          label="Nouveau"
          icon="add"
          no-caps
          class="gt-xs"
          @click="form?.focus()"
        />
        <StatusStamp v-if="journal" :status="journal.status" />
        <q-space />
        <q-input
          :model-value="date"
          type="date"
          label="Date"
          stack-label
          dense
          outlined
          :max="today"
          class="no-print"
          @update:model-value="chooseDate"
        />
      </div>
      <p v-if="date">Journée du {{ shownDate }}</p>
      <p v-if="error" class="text-negative" role="alert">{{ error }}</p>

      <q-spinner v-if="loading" size="2em" />
      <div v-else-if="!journal">
        <p>La journée n’est pas encore créée.</p>
        <q-btn v-if="canCreate" color="primary" label="Nouvelle journée" no-caps @click="create" />
      </div>

      <template v-else>
        <q-list bordered separator class="bg-white">
          <q-item v-for="o in operations" :key="o.id">
            <q-item-section>
              <q-item-label>{{ o.label }}</q-item-label>
              <q-item-label v-if="o.note" caption>{{ o.note }}</q-item-label>
            </q-item-section>
            <q-item-section side>
              <span class="amount" :class="COLORS[o.direction]">
                {{ SIGNS[o.direction] }}{{ formatAr(o.amount) }}
              </span>
            </q-item-section>
            <q-item-section v-if="!readOnly" side class="tw:flex-row">
              <q-btn
                flat
                round
                dense
                icon="edit"
                :aria-label="`Modifier ${o.label}`"
                @click="form?.edit(o)"
              />
              <q-btn
                flat
                round
                dense
                icon="delete"
                :aria-label="`Supprimer ${o.label}`"
                @click="toDelete = o"
              />
            </q-item-section>
          </q-item>
          <q-item v-if="!operations.length">
            <q-item-section>Aucune ligne.</q-item-section>
          </q-item>
        </q-list>
        <p class="total">Total : {{ formatAr(total) }}</p>

        <OperationForm
          v-if="!readOnly"
          ref="form"
          :key="category.id"
          :category-id="category.id"
          :default-direction="category.defaultDirection"
          :ids="operations.map((o) => o.id)"
          :save="save"
        />

        <q-page-sticky v-if="!readOnly" position="bottom-left" :offset="[18, 18]" class="lt-sm">
          <q-btn
            fab
            color="primary"
            icon="add"
            aria-label="Nouvelle ligne"
            @click="form?.focus()"
          />
        </q-page-sticky>

        <q-dialog :model-value="!!toDelete" @update:model-value="toDelete = null">
          <q-card>
            <q-card-section>Supprimer la ligne « {{ toDelete?.label }} » ?</q-card-section>
            <q-card-actions align="right">
              <q-btn v-close-popup flat label="Annuler" no-caps />
              <q-btn
                v-close-popup
                color="negative"
                label="Supprimer"
                no-caps
                @click="remove(toDelete!.id)"
              />
            </q-card-actions>
          </q-card>
        </q-dialog>
      </template>
    </template>
  </q-page>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';
import StatusStamp from '@/components/StatusStamp.vue';
import { formatAr, SIGNS } from '@/utils/format';
import type { Operation } from '@/types/journal';
import OperationForm from './components/OperationForm.vue';
import { useCategoryPage } from './composables/pages/useCategoryPage';

const COLORS = { in: 'text-positive', out: 'text-negative', neutral: 'text-grey-8' };

const {
  today,
  date,
  shownDate,
  journal,
  loading,
  error,
  readOnly,
  canCreate,
  category,
  categoriesLoading,
  operations,
  total,
  create,
  save,
  remove,
} = useCategoryPage();
const form = useTemplateRef('form');
const toDelete = ref<Operation | null>(null);
const router = useRouter();
function chooseDate(value: unknown) {
  const chosen = typeof value === 'string' && value !== today.value ? value : '';
  void router.replace({ query: chosen ? { date: chosen } : {} });
}
</script>

<style scoped>
.amount {
  font-weight: 700;
}
.total {
  margin-top: 8px;
  padding-bottom: 4px;
  text-align: right;
  font: 800 26px var(--title);
  border-bottom: 5px double var(--text);
}
</style>
