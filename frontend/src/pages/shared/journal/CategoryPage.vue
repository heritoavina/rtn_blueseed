<template>
  <q-page padding>
    <q-spinner v-if="categoriesLoading" size="2em" />
    <p v-else-if="!category">Rubrique inconnue.</p>
    <template v-else>
      <h1 class="text-h5">{{ category.name }}</h1>
      <p v-if="date">Journée du {{ shownDate }}</p>
      <p v-if="error" class="text-negative" role="alert">{{ error }}</p>

      <q-spinner v-if="loading" size="2em" />
      <div v-else-if="!journal">
        <p>La journée n’est pas encore créée.</p>
        <q-btn v-if="canCreate" color="primary" label="Nouvelle journée" no-caps @click="create" />
      </div>

      <template v-else>
        <q-list bordered separator>
          <q-item v-for="o in operations" :key="o.id">
            <q-item-section>
              <q-item-label>{{ o.label }}</q-item-label>
              <q-item-label v-if="o.note" caption>{{ o.note }}</q-item-label>
            </q-item-section>
            <q-item-section side>
              {{ SIGNS[o.direction] }}{{ o.amount.toLocaleString('fr-FR') }} Ar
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
        <p class="text-h6 text-right">Total : {{ total.toLocaleString('fr-FR') }} Ar</p>

        <OperationForm
          v-if="!readOnly"
          ref="form"
          :key="category.id"
          :category-id="category.id"
          :default-direction="category.defaultDirection"
          :ids="operations.map((o) => o.id)"
          :save="save"
        />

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
import type { Operation } from '@/types/journal';
import OperationForm from './components/OperationForm.vue';
import { useCategoryPage } from './composables/pages/useCategoryPage';

const SIGNS = { in: '+ ', out: '− ', neutral: '' };

const {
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
</script>
