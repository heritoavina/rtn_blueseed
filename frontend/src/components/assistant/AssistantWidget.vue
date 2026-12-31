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
      <q-card-section class="entete row items-center no-wrap q-py-sm q-px-sm">
        <span class="avatar entete-avatar" aria-hidden="true">
          <q-icon name="auto_awesome" />
        </span>
        <div class="col q-pl-sm">
          <div class="text-weight-bold">{{ listing ? 'Mes conversations' : 'Assistant' }}</div>
          <div class="sous-titre">Sur votre cahier · lecture seule</div>
        </div>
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
        <div class="q-pa-sm">
          <q-btn
            unelevated
            no-caps
            color="primary"
            class="full-width"
            icon="add_comment"
            label="Nouvelle conversation"
            @click="newChat"
          />
        </div>
      </div>

      <q-card-section v-show="!listing" ref="thread" class="col scroll fil" aria-live="polite">
        <div v-if="!turns.length" class="accueil column no-wrap">
          <div class="text-center q-mt-md">
            <span class="avatar grand" aria-hidden="true"><q-icon name="auto_awesome" /></span>
            <div class="bonjour">Bonjour, que voulez-vous savoir ?</div>
            <div class="discret">Posez une question sur le cahier. Je ne modifie jamais rien.</div>
          </div>
          <div class="tuiles">
            <button
              v-for="q in SUGGESTIONS"
              :key="q.label"
              type="button"
              class="tuile"
              @click="ask(q.question)"
            >
              <q-icon :name="q.icon" size="20px" color="primary" />
              <span class="text-weight-bold">{{ q.label }}</span>
              <span class="discret">{{ q.hint }}</span>
            </button>
          </div>
        </div>

        <template v-for="(turn, i) in turns" :key="i">
          <div v-if="turn.role === 'user'" class="moi">
            <span class="tw:sr-only">Vous :</span>
            <div class="bulle">{{ turn.text }}</div>
            <time v-if="turn.at">{{ formatTime(turn.at) }}</time>
          </div>
          <div v-else class="lui">
            <span class="avatar petit" aria-hidden="true"><q-icon name="auto_awesome" /></span>
            <div class="colonne">
              <span class="tw:sr-only">Assistant :</span>
              <!-- eslint-disable-next-line vue/no-v-html -- markdown-it échappe tout HTML -->
              <div class="bulle reponse" v-html="md.render(turn.text)" />
              <DataBlocks v-if="turn.data?.length" :blocks="turn.data" />
              <div v-if="turn.sources?.length" class="sources">
                <span class="discret">Sources</span>
                <span v-for="(s, j) in turn.sources" :key="j" class="source">
                  <q-icon name="event" size="14px" />
                  <router-link v-if="s.period && DATE.test(s.period)" :to="`/journal/${s.period}`">
                    Journée du {{ formatDate(s.period) }}
                  </router-link>
                  <template v-else>
                    {{ TOOLS[s.tool] ?? s.tool }}{{ s.period ? `, ${s.period}` : '' }}
                  </template>
                </span>
              </div>
              <div v-if="i === turns.length - 1 && !waiting" class="suites">
                <button
                  v-for="q in followUps(turn)"
                  :key="q.label"
                  type="button"
                  class="suite"
                  @click="ask(q.question)"
                >
                  {{ q.label }}
                </button>
              </div>
              <div class="actions">
                <q-btn
                  flat
                  dense
                  no-caps
                  size="sm"
                  icon="content_copy"
                  label="Copier"
                  aria-label="Copier la réponse"
                  @click="copyToClipboard(turn.text)"
                />
                <q-btn
                  v-if="i === turns.length - 1 && !waiting"
                  flat
                  dense
                  no-caps
                  size="sm"
                  icon="refresh"
                  label="Réessayer"
                  aria-label="Réessayer"
                  @click="retry"
                />
                <time v-if="turn.at">{{ formatTime(turn.at) }}</time>
              </div>
            </div>
          </div>
        </template>

        <div v-if="waiting" class="lui">
          <span class="avatar petit" aria-hidden="true"><q-icon name="auto_awesome" /></span>
          <div class="bulle row items-center no-wrap q-gutter-x-sm">
            <q-spinner-dots size="2em" color="primary" />
            <span class="discret">Lecture du cahier…</span>
            <q-btn flat dense no-caps color="negative" icon="stop" label="Arrêter" @click="stop" />
          </div>
        </div>
        <p v-if="error" class="text-negative q-mt-sm" role="alert">{{ error }}</p>
      </q-card-section>

      <q-form v-show="!listing" class="pied row items-end no-wrap q-pa-sm" @submit="send()">
        <q-input
          v-model="draft"
          class="col"
          dense
          rounded
          outlined
          autogrow
          aria-label="Votre question"
          placeholder="Posez votre question…"
          maxlength="1000"
          @keydown.enter.exact.prevent="send()"
        />
        <q-btn
          v-if="dictation.supported"
          flat
          round
          :icon="dictation.listening.value ? 'mic_off' : 'mic'"
          :color="dictation.listening.value ? 'negative' : 'primary'"
          :aria-label="dictation.listening.value ? 'Arrêter la dictée' : 'Dicter la question'"
          title="La voix est traitée par le service du navigateur"
          @click="dictation.toggle"
        />
        <q-btn
          unelevated
          round
          color="primary"
          type="submit"
          icon="send"
          aria-label="Envoyer"
          :disable="waiting"
        />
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
import type { Turn } from '@/services/assistant';
import { addDays, formatDate, formatTime } from '@/utils/format';

const SUGGESTIONS = [
  {
    label: 'Point du soir',
    hint: 'Totaux et ce qui cloche',
    icon: 'auto_awesome',
    question: 'Fais le point du soir d’aujourd’hui : totaux et ce qui cloche.',
  },
  {
    label: 'Aujourd’hui',
    hint: 'Les lignes de la journée',
    icon: 'today',
    question: 'Que s’est-il passé aujourd’hui ?',
  },
  {
    label: 'Cette semaine',
    hint: 'Comparée à la précédente',
    icon: 'history',
    question: 'Résume cette semaine et compare-la à la précédente.',
  },
  {
    label: 'Anomalies',
    hint: 'Doublons, oublis, montants',
    icon: 'warning_amber',
    question: 'Y a-t-il des anomalies ce mois-ci ?',
  },
];

type FollowUp = { label: string; question: string };
const WEEK: FollowUp = {
  label: 'Et la semaine ?',
  question: 'Résume cette semaine et compare-la à la précédente.',
};
const TOMORROW: FollowUp = {
  label: 'Estimation de demain',
  question: 'Quelle est l’estimation pour demain ?',
};

const before = (date: string) => formatDate(addDays(date, -1));

/** Questions proposées : liste fixe choisie d'après les cartes de la réponse, jamais par le modèle. */
function followUps(turn: Turn): FollowUp[] {
  const blocks = turn.data ?? [];
  const day = blocks.find((b) => b.kind === 'day');
  const deleted = blocks.some((b) => b.checks?.some((c) => c.level === 'bad'));
  const found: FollowUp[] = [];
  if (deleted) {
    found.push({
      label: 'Qui a supprimé la ligne ?',
      question: 'Qui a modifié ou supprimé des lignes, et quand ?',
    });
  }
  if (day && !day.status) {
    const date = formatDate(day.date!);
    found.push(
      { label: 'Résumer la veille', question: `Fais le point du soir du ${before(day.date!)}.` },
      { label: 'Estimation de ce jour', question: `Quelle est l’estimation pour le ${date} ?` },
    );
  } else if (day) found.push(WEEK, TOMORROW);
  else if (blocks.some((b) => b.kind === 'compare')) found.push(TOMORROW);
  return found;
}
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
    : 'width: 360px; height: 620px; max-height: 85vh';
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
.entete {
  background: var(--q-primary);
  color: #fff;
}
.entete :deep(.q-btn) {
  font-size: 12px;
}
.sous-titre {
  white-space: nowrap;
  font-size: 0.6875rem;
  opacity: 0.8;
}
.avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: var(--q-primary);
  color: #fff;
}
.avatar.grand {
  display: inline-grid;
  width: 56px;
  height: 56px;
  border-radius: 18px;
  font-size: 26px;
}
.entete-avatar {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: #fff;
  color: var(--q-primary);
  font-size: 18px;
}
.fil {
  background: #eae8f0;
}
.pied {
  background: var(--card);
  border-top: 1px solid var(--rule);
}
.accueil {
  min-height: 100%;
}
.bonjour {
  font-size: 1.15rem;
  font-weight: 700;
  margin-top: 12px;
}
.discret {
  color: var(--stone);
  font-size: 0.75rem;
}
.tuiles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: auto;
  padding-top: 16px;
}
.tuile {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  text-align: left;
  padding: 12px;
  border: 1px solid #d8d4e2;
  border-radius: 14px;
  background: var(--card);
  box-shadow: 0 4px 14px rgb(42 28 48 / 8%);
  font: inherit;
  cursor: pointer;
}
.tuile:hover {
  border-color: var(--q-primary);
}
.bulle {
  padding: 10px 14px;
  overflow-wrap: anywhere;
}
.moi {
  margin: 0 0 14px auto;
  max-width: 82%;
  width: fit-content;
  text-align: right;
}
.moi .bulle {
  background: var(--q-primary);
  color: #fff;
  border-radius: 18px 18px 4px;
  text-align: left;
  white-space: pre-wrap;
}
time {
  display: block;
  color: var(--stone);
  font-size: 0.6875rem;
}
.lui {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 14px;
}
.colonne {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}
.colonne > :deep(.cartes) {
  align-self: stretch;
}
.lui .bulle {
  background: var(--card);
  border-radius: 4px 18px 18px;
  box-shadow: 0 1px 2px rgb(42 28 48 / 14%);
  max-width: 100%;
}
.sources,
.suites,
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.source {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border: 1px solid #d8d4e2;
  border-radius: 8px;
  background: var(--card);
  color: var(--q-primary);
  font-size: 0.75rem;
  font-weight: 600;
}
.suite {
  border: 1.5px solid var(--q-primary);
  border-radius: 99px;
  background: none;
  color: var(--q-primary);
  padding: 5px 12px;
  font: inherit;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
}
.suite:hover {
  background: var(--card);
}
.actions {
  color: var(--stone);
}
.reponse {
  overflow-x: auto;
}
.reponse :deep(:is(p, ul, ol, table)) {
  margin: 0 0 8px;
}
.reponse :deep(> :last-child) {
  margin-bottom: 0;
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
