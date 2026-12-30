<template>
  <q-page class="column-page">
    <q-spinner v-if="categoriesLoading" size="2em" />
    <p v-else-if="!category">Rubrique inconnue.</p>
    <template v-else>
      <PageTitle>{{ category.name }}</PageTitle>
      <p v-if="error" class="text-negative" role="alert">{{ error }}</p>

      <q-spinner v-if="loading" size="2em" />
      <template v-else>
        <!-- Le tableau est toujours là, même vide. -->
        <LineSheet
          :sheet="`${requested ?? ''}/${category.id}`"
          :category-id="category.id"
          :default-direction="category.defaultDirection"
          :operations="operations"
          :totals="totals"
          :read-only="journal ? readOnly : !canCreate"
          :save="saveLine"
          :remove="remove"
        />
      </template>
    </template>
  </q-page>
</template>

<script setup lang="ts">
import PageTitle from '@/components/PageTitle.vue';
import type { OperationInput } from '@/types/journal';
import LineSheet from './components/LineSheet.vue';
import { useCategoryPage } from './composables/pages/useCategoryPage';

const {
  requested,
  journal,
  loading,
  error,
  readOnly,
  canCreate,
  category,
  categoriesLoading,
  operations,
  totals,
  create,
  save,
  remove,
} = useCategoryPage();

/** La première ligne saisie crée la journée. */
async function saveLine(input: OperationInput, id?: number) {
  // Un autre écran a pu la créer entre-temps.
  if (!journal.value && !(await create()) && !journal.value) return false;
  return save(input, id);
}
</script>
