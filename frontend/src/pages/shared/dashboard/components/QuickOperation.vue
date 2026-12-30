<template>
  <q-card class="tw:w-full" style="max-width: 900px">
    <q-card-section>
      <h2 class="section-title">Nouvelle opération du jour</h2>
      <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
      <q-select
        v-model="categoryId"
        :options="categories"
        option-value="id"
        option-label="name"
        emit-value
        map-options
        label="Rubrique"
        outlined
        dense
      />
      <OperationForm
        v-if="category"
        :key="category.id"
        :category-id="category.id"
        :default-direction="category.defaultDirection"
        :ids="[]"
        :save="save"
      />
    </q-card-section>
    <q-card-actions align="right">
      <q-btn v-close-popup flat label="Fermer" no-caps />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { Category, OperationInput } from '@/types/journal';
import OperationForm from '../../journal/components/OperationForm.vue';

const props = defineProps<{
  categories: Category[];
  error: string;
  save: (input: OperationInput) => Promise<boolean>;
}>();

const categoryId = ref('');
const category = computed(() => props.categories.find((c) => c.id === categoryId.value));
</script>
