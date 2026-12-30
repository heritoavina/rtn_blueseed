<template>
  <q-page padding>
    <div class="page-head no-print">
      <PageTitle>Journée du {{ shownDate }}</PageTitle>
      <q-btn v-if="canCreate" color="primary" label="Nouvelle journée" no-caps @click="create" />
      <q-btn
        v-if="journal && !readOnly"
        color="primary"
        label="Valider la journée"
        no-caps
        @click="confirmation = true"
      />
      <StatusStamp v-if="journal" :status="journal.status" />
      <q-space />
      <ExportActions v-if="journal" :journal="journal" :categories="categoryStore.categories" />
    </div>

    <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
    <q-spinner v-if="loading" size="2em" />
    <p v-else-if="!journal && !error" :class="{ notice: !canCreate }">
      Aucune journée à cette date.
    </p>

    <template v-else-if="journal">
      <JournalTotals class="no-print" :totals="journal.totals" />
      <DayBook :journal="journal" :categories="categoryStore.categories" />
      <q-dialog v-model="confirmation">
        <q-card>
          <q-card-section>
            <h2 class="text-h6 q-mt-none">Valider la journée du {{ shownDate }}</h2>
            <JournalTotals :totals="journal.totals" />
            <p>
              Après validation, plus aucune opération ne pourra être ajoutée, modifiée ou supprimée.
              Cette action est irréversible.
            </p>
          </q-card-section>
          <q-card-actions align="right">
            <q-btn v-close-popup flat label="Annuler" no-caps />
            <q-btn
              v-close-popup
              color="primary"
              label="Valider définitivement"
              no-caps
              @click="validate"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </template>
  </q-page>
</template>

<script setup lang="ts">
import PageTitle from '@/components/PageTitle.vue';
import { ref, watch } from 'vue';
import StatusStamp from '@/components/StatusStamp.vue';
import DayBook from './components/DayBook.vue';
import ExportActions from './components/ExportActions.vue';
import JournalTotals from './components/JournalTotals.vue';
import { useJournalPage } from './composables/pages/useJournalPage';

const {
  categoryStore,
  date,
  shownDate,
  journal,
  loading,
  error,
  readOnly,
  canCreate,
  create,
  validate,
} = useJournalPage();
const confirmation = ref(false);
// On ne valide jamais une autre journée que celle annoncée dans la fenêtre.
watch(date, () => (confirmation.value = false));
</script>
