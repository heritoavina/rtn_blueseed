<template>
  <div class="tw:fixed tw:right-4 tw:bottom-4" style="z-index: 3000">
    <q-btn
      v-if="!opened"
      fab
      color="primary"
      icon="chat"
      aria-label="Ouvrir l’assistant"
      @click="opened = true"
    />
    <q-card
      v-else
      role="dialog"
      aria-label="Assistant"
      class="column no-wrap"
      :class="$q.screen.lt.sm ? 'fixed-full' : ''"
      :square="expanded"
      :style="size"
    >
      <div
        v-if="expanded && !$q.screen.lt.sm"
        class="poignee"
        role="separator"
        aria-orientation="vertical"
        aria-label="Largeur du volet"
        :aria-valuenow="width"
        tabindex="0"
        @pointerdown="drag"
        @keydown.left.prevent="resize(width + 40)"
        @keydown.right.prevent="resize(width - 40)"
      />
      <q-card-section class="row items-center q-py-sm bg-primary text-white">
        <div class="col text-subtitle1">Assistant</div>
        <q-btn
          flat
          dense
          round
          icon="print"
          aria-label="Imprimer la conversation"
          :disable="!turns.length"
          @click="print"
        />
        <q-btn
          flat
          dense
          round
          icon="add_comment"
          aria-label="Nouvelle conversation"
          :disable="waiting"
          @click="newChat"
        />
        <q-btn
          flat
          dense
          round
          icon="history"
          :aria-label="listing ? 'Revenir à la conversation' : 'Mes conversations'"
          :disable="waiting"
          @click="listing = !listing"
        />
        <q-btn
          v-if="!$q.screen.lt.sm"
          flat
          dense
          round
          :icon="expanded ? 'close_fullscreen' : 'open_in_full'"
          :aria-label="expanded ? 'Rétrécir l’assistant' : 'Agrandir l’assistant'"
          @click="expanded = !expanded"
        />
        <q-btn
          flat
          dense
          round
          icon="remove"
          aria-label="Réduire l’assistant"
          @click="opened = false"
        />
      </q-card-section>

      <div v-if="listing" class="col scroll">
        <ConversationList @open="show" @deleted="forget" />
      </div>

      <q-card-section v-show="!listing" ref="thread" class="col scroll" aria-live="polite">
        <template v-if="!turns.length">
          <p class="text-grey-7">Posez une question sur le cahier.</p>
          <q-chip v-for="q in SUGGESTIONS" :key="q.label" clickable @click="ask(q.question)">
            {{ q.label }}
          </q-chip>
        </template>
        <div v-for="(turn, i) in turns" :key="i" class="q-mb-md">
          <div class="text-caption text-grey-7">
            {{ turn.role === 'user' ? 'Vous' : 'Assistant' }}
          </div>
          <!-- eslint-disable-next-line vue/no-v-html -- markdown-it échappe tout HTML -->
          <div v-if="turn.role === 'assistant'" class="reponse" v-html="md.render(turn.text)" />
          <div v-else style="white-space: pre-wrap">{{ turn.text }}</div>
          <DataBlocks v-if="turn.data?.length" :blocks="turn.data" />
          <div v-for="(s, j) in turn.sources" :key="j" class="text-caption text-grey-7">
            Source : {{ TOOLS[s.tool] ?? s.tool
            }}<template v-if="s.period"
              >,
              <router-link v-if="DATE.test(s.period)" :to="`/journal/${s.period}`">
                journée du {{ s.period.split('-').reverse().join('/') }}
              </router-link>
              <template v-else>{{ s.period }}</template>
            </template>
          </div>
          <template v-if="turn.role === 'assistant'">
            <q-btn
              flat
              dense
              round
              size="sm"
              icon="content_copy"
              aria-label="Copier la réponse"
              @click="copyToClipboard(turn.text)"
            />
            <q-btn
              v-if="i === turns.length - 1 && !waiting"
              flat
              dense
              round
              size="sm"
              icon="refresh"
              aria-label="Réessayer"
              @click="retry"
            />
          </template>
        </div>
        <div v-if="waiting" class="row items-center q-gutter-sm">
          <q-spinner-dots size="2em" />
          <q-btn flat dense no-caps icon="stop" label="Arrêter" @click="stop" />
        </div>
        <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
      </q-card-section>

      <q-form v-show="!listing" class="row items-end no-wrap q-pa-sm" @submit="send()">
        <q-input
          v-model="draft"
          class="col"
          dense
          outlined
          autogrow
          label="Votre question"
          maxlength="1000"
          @keydown.enter.exact.prevent="send()"
        />
        <q-btn
          v-if="dictation.supported"
          flat
          round
          :icon="dictation.listening.value ? 'mic_off' : 'mic'"
          :color="dictation.listening.value ? 'negative' : undefined"
          :aria-label="dictation.listening.value ? 'Arrêter la dictée' : 'Dicter la question'"
          title="La voix est traitée par le service du navigateur"
          @click="dictation.toggle"
        />
        <q-btn flat round type="submit" icon="send" aria-label="Envoyer" :disable="waiting" />
      </q-form>
    </q-card>
  </div>
</template>

<script setup lang="ts">
import MarkdownIt from 'markdown-it';
import { copyToClipboard, useQuasar } from 'quasar';
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue';
import ConversationList from './ConversationList.vue';
import DataBlocks from './DataBlocks.vue';
import { useAssistant } from '@/composables/useAssistant';
import { useDictation } from '@/composables/useDictation';

const SUGGESTIONS = [
  {
    label: 'Point du soir',
    question: 'Fais le point du soir d’aujourd’hui : totaux et ce qui cloche.',
  },
  { label: 'Aujourd’hui', question: 'Que s’est-il passé aujourd’hui ?' },
  { label: 'Cette semaine', question: 'Résume cette semaine et compare-la à la précédente.' },
  { label: 'Anomalies', question: 'Y a-t-il des anomalies ce mois-ci ?' },
];
const TOOLS: Record<string, string> = {
  operations: 'lignes',
  summary: 'totaux',
  compare: 'comparaison',
  days: 'journées',
  day: 'journée',
  anomalies: 'contrôle des anomalies',
  forecast: 'estimation',
  reference: 'rubriques et règles',
  documents: 'documents de l’entreprise',
  changes: 'modifications',
  quantities: 'quantités',
};
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// La fenêtre vit dans le cadre : la conversation reste en changeant de page, et s'efface à la déconnexion.
const opened = ref(false);
const expanded = ref(false);
const $q = useQuasar();
const width = ref(640);
const resize = (next: number) => (width.value = Math.min(1200, Math.max(360, next)));
function drag(start: PointerEvent) {
  const handle = start.target as HTMLElement;
  handle.setPointerCapture(start.pointerId);
  handle.onpointermove = (e) => resize(window.innerWidth - e.clientX);
  handle.onpointerup = () => (handle.onpointermove = null);
}
const size = computed(() => {
  if ($q.screen.lt.sm) return '';
  return expanded.value
    ? `position: fixed; top: 0; right: 0; bottom: 0; width: min(${width.value}px, 100vw)`
    : 'width: 360px; height: 500px; max-height: 80vh';
});
// Ni lien ni image : un libellé piégé ne doit pas faire sortir de données par la réponse.
const md = new MarkdownIt({ breaks: true }).disable(['link', 'autolink', 'image']);
const { turns, draft, waiting, error, conversationId, send, ask, retry, reset, open, stop } =
  useAssistant();
const listing = ref(false);
const dictation = useDictation((text) => (draft.value = text.slice(0, 1000)));

function newChat() {
  reset();
  listing.value = false;
}
function show(id: number) {
  listing.value = false;
  return open(id);
}
/** Imprime une copie de la conversation seule (ou « Enregistrer en PDF » dans le navigateur). */
function print() {
  const copy = document.createElement('div');
  copy.className = 'impression-assistant';
  copy.innerHTML = thread.value!.$el.innerHTML;
  copy.querySelectorAll('button').forEach((b) => {
    if (!b.closest('th')) b.remove();
  });
  document.body.append(copy);
  window.print();
  copy.remove();
}
function forget(id: number) {
  if (id === conversationId.value) reset();
}
const thread = useTemplateRef<{ $el: HTMLElement }>('thread');

watch([() => turns.value.length, opened], async () => {
  await nextTick();
  thread.value?.$el.scrollTo({ top: thread.value.$el.scrollHeight });
});
</script>

<style>
.impression-assistant {
  display: none;
}
@media print {
  body:has(> .impression-assistant) > :not(.impression-assistant) {
    display: none !important;
  }
  .impression-assistant {
    display: block;
  }
}
</style>

<style scoped>
.poignee {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 8px;
  cursor: ew-resize;
  touch-action: none;
  z-index: 1;
}
.poignee:is(:hover, :focus-visible) {
  background: var(--q-primary);
}
.reponse {
  overflow-x: auto;
}
.reponse :deep(:is(p, ul, ol, table)) {
  margin: 0 0 8px;
}
.reponse :deep(:is(ul, ol)) {
  padding-left: 20px;
}
.reponse :deep(:is(h1, h2, h3, h4)) {
  margin: 8px 0 4px;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.4;
}
.reponse :deep(table) {
  border-collapse: collapse;
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
}
.reponse :deep(:is(th, td)) {
  border: 1px solid rgb(0 0 0 / 12%);
  padding: 4px 8px;
  text-align: left;
}
</style>
