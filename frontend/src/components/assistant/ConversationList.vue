<template>
  <div class="q-pa-sm">
    <q-input
      v-model="search"
      dense
      outlined
      clearable
      debounce="300"
      label="Rechercher une conversation"
    />
    <p v-if="error" class="text-negative q-mt-sm" role="alert">{{ error }}</p>
    <p v-else-if="!items.length" class="text-grey-7 q-mt-sm">Aucune conversation.</p>
    <q-list separator>
      <q-item v-for="c in items" :key="c.id" clickable @click="emit('open', c.id)">
        <q-item-section>
          <q-item-label lines="1">{{ c.title }}</q-item-label>
          <q-item-label caption>{{ new Date(c.updatedAt).toLocaleString('fr-FR') }}</q-item-label>
        </q-item-section>
        <q-item-section side>
          <div class="row no-wrap">
            <q-btn
              flat
              dense
              round
              size="sm"
              icon="edit"
              :aria-label="`Renommer ${c.title}`"
              @click.stop="rename(c)"
            />
            <q-btn
              flat
              dense
              round
              size="sm"
              icon="delete"
              :aria-label="`Supprimer ${c.title}`"
              @click.stop="remove(c)"
            />
          </div>
        </q-item-section>
      </q-item>
    </q-list>
  </div>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar';
import { ref, watch } from 'vue';
import {
  deleteConversation,
  listConversations,
  renameConversation,
  type Conversation,
} from '@/services/assistant';

const emit = defineEmits<{ open: [id: number]; deleted: [id: number] }>();
const $q = useQuasar();
const search = ref<string | null>('');
const items = ref<Conversation[]>([]);
const error = ref('');

async function run(action: () => Promise<unknown>) {
  error.value = '';
  try {
    await action();
    items.value = await listConversations(search.value ?? '');
  } catch (e) {
    error.value = (e as Error).message;
  }
}

watch(search, () => run(async () => {}), { immediate: true });

// La fenêtre de dialogue doit passer au-dessus de l'assistant (z-index 3000).
const style = 'z-index: 7000';

function rename(c: Conversation) {
  $q.dialog({
    title: 'Renommer la conversation',
    prompt: { model: c.title, maxlength: 60, isValid: (v: string) => !!v.trim() },
    cancel: 'Annuler',
    ok: 'Renommer',
    style,
  }).onOk((title: string) => void run(() => renameConversation(c.id, title)));
}

function remove(c: Conversation) {
  $q.dialog({
    title: 'Supprimer la conversation ?',
    message: c.title,
    cancel: 'Annuler',
    ok: { label: 'Supprimer', color: 'negative' },
    style,
  }).onOk(
    () =>
      void run(async () => {
        await deleteConversation(c.id);
        emit('deleted', c.id);
      }),
  );
}
</script>
