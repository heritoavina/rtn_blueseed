<template>
  <q-page padding>
    <div class="row items-center q-gutter-sm q-mb-md">
      <h1 class="text-h5 q-my-none">Journée du {{ shownDate }}</h1>
      <q-btn v-if="canCreate" color="primary" label="Nouvelle journée" no-caps @click="create" />
      <q-btn
        v-if="journal && !readOnly"
        color="primary"
        label="Valider la journée"
        no-caps
        @click="confirmation = true"
      />
      <q-badge v-if="journal?.status === 'validated'" color="positive" label="Validée" />
      <q-badge
        v-if="journal?.status === 'locked'"
        color="grey-8"
        label="Verrouillée, non validée"
      />
    </div>

    <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
    <q-spinner v-if="loading" size="2em" />
    <p v-else-if="!journal && !error">Aucune journée à cette date.</p>

    <template v-else-if="journal">
      <JournalTotals :totals="journal.totals" />
      <q-list bordered separator>
        <q-item
          v-for="c in categoryStore.categories"
          :key="c.id"
          :to="{ path: `/categories/${c.id}`, query: requested ? { date: requested } : {} }"
        >
          <q-item-section>{{ c.name }}</q-item-section>
          <q-item-section side>{{ lineCounts[c.id] ?? 0 }} ligne(s)</q-item-section>
        </q-item>
      </q-list>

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
import { ref, watch } from 'vue';
import JournalTotals from './components/JournalTotals.vue';
import { useJournalPage } from './composables/pages/useJournalPage';

const {
  categoryStore,
  date,
  requested,
  shownDate,
  journal,
  loading,
  error,
  readOnly,
  canCreate,
  lineCounts,
  create,
  validate,
} = useJournalPage();
const confirmation = ref(false);
// On ne valide jamais une autre journée que celle annoncée dans la fenêtre.
watch(date, () => (confirmation.value = false));
</script>
