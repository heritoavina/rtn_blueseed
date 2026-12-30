<template>
  <q-page class="column-page">
    <PageTitle>Journée du {{ shownDate }}</PageTitle>
    <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
    <q-spinner v-if="loading" size="2em" />
    <section v-else-if="!journal && !error" class="panel empty">
      <p>Aucune journée à cette date.</p>
      <q-btn
        v-if="canCreate"
        unelevated
        color="primary"
        label="Nouvelle journée"
        no-caps
        @click="create"
      />
    </section>

    <template v-else-if="journal">
      <div class="desk no-print">
        <section class="panel sheet">
          <h2 class="section-title">Solde de la journée</h2>
          <JournalTotals :totals="journal.totals" />
          <p class="hint">Les lignes Neutre ne sont pas comptées.</p>
        </section>
        <section class="panel sheet close">
          <h2 class="section-title">Clôture</h2>
          <p>{{ closing }}</p>
          <q-btn
            v-if="!readOnly"
            unelevated
            color="primary"
            label="Valider la journée"
            no-caps
            @click="confirmation = true"
          />
          <ExportActions
            class="exports"
            :journal="journal"
            :categories="categoryStore.categories"
          />
        </section>
      </div>
      <DayBook :journal="journal" :categories="categoryStore.categories" />
      <q-dialog v-model="confirmation">
        <q-card>
          <q-card-section>
            <h2 class="section-title q-mb-sm">Valider la journée du {{ shownDate }}</h2>
            <JournalTotals :totals="journal.totals" />
            <p class="q-mt-md q-mb-none">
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
import { computed, ref, watch } from 'vue';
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
const closing = computed(() => {
  if (journal.value?.status === 'validated') {
    return 'La journée est validée. Ses lignes ne peuvent plus être modifiées.';
  }
  if (journal.value?.status === 'locked') {
    return 'La journée n’a pas été validée à temps. Ses lignes ne peuvent plus être modifiées.';
  }
  return readOnly.value
    ? 'La saisie est en cours.'
    : 'Vérifiez le solde avant de valider : les lignes ne pourront plus être modifiées.';
});
// On ne valide jamais une autre journée que celle annoncée dans la fenêtre.
watch(date, () => (confirmation.value = false));
</script>

<style scoped>
.desk {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: 20px;
}
.sheet {
  padding: 20px 24px 24px;
}
.sheet h2 {
  margin-bottom: 10px;
}
.sheet p {
  margin: 0;
}
.sheet .hint {
  margin-top: 16px;
  font-size: 14px;
  color: var(--stone);
}
.close {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.close h2 {
  margin-bottom: 0;
}
.close > .q-btn {
  min-height: 48px;
}
.exports {
  margin-top: auto;
}
.empty {
  padding: 48px 24px;
  text-align: center;
}
.empty p {
  margin: 0;
  color: var(--stone);
}
.empty .q-btn {
  min-height: 44px;
  margin-top: 16px;
}
@media (max-width: 900px) {
  .desk {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
