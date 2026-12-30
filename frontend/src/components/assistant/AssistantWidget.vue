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
      <q-card-section class="row items-center q-py-sm bg-primary text-white">
        <div class="col text-subtitle1">Assistant</div>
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

      <q-card-section ref="thread" class="col scroll" aria-live="polite">
        <p v-if="!turns.length" class="text-grey-7">Posez une question sur le cahier.</p>
        <div v-for="(turn, i) in turns" :key="i" class="q-mb-md">
          <div class="text-caption text-grey-7">
            {{ turn.role === 'user' ? 'Vous' : 'Assistant' }}
          </div>
          <!-- eslint-disable-next-line vue/no-v-html -- markdown-it échappe tout HTML -->
          <div v-if="turn.role === 'assistant'" class="reponse" v-html="md.render(turn.text)" />
          <div v-else style="white-space: pre-wrap">{{ turn.text }}</div>
          <div v-for="(s, j) in turn.sources" :key="j" class="text-caption text-grey-7">
            Source : {{ s.tool }}<template v-if="s.period">, {{ s.period }}</template
            ><template v-if="s.count"> ({{ s.count }})</template>
          </div>
        </div>
        <q-spinner-dots v-if="waiting" size="2em" />
        <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
      </q-card-section>

      <q-form class="row items-end no-wrap q-pa-sm" @submit="send">
        <q-input
          v-model="draft"
          class="col"
          dense
          outlined
          autogrow
          label="Votre question"
          maxlength="1000"
          @keydown.enter.exact.prevent="send"
        />
        <q-btn flat round type="submit" icon="send" aria-label="Envoyer" :disable="waiting" />
      </q-form>
    </q-card>
  </div>
</template>

<script setup lang="ts">
import MarkdownIt from 'markdown-it';
import { useQuasar } from 'quasar';
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue';
import { useAssistant } from '@/composables/useAssistant';

// La fenêtre vit dans le cadre : la conversation reste en changeant de page, et s'efface à la déconnexion.
const opened = ref(false);
const expanded = ref(false);
const $q = useQuasar();
const size = computed(() => {
  if ($q.screen.lt.sm) return '';
  return expanded.value
    ? 'position: fixed; top: 0; right: 0; bottom: 0; width: min(640px, 100vw)'
    : 'width: 360px; height: 500px; max-height: 80vh';
});
// Ni lien ni image : un libellé piégé ne doit pas faire sortir de données par la réponse.
const md = new MarkdownIt({ breaks: true }).disable(['link', 'autolink', 'image']);
const { turns, draft, waiting, error, send } = useAssistant();
const thread = useTemplateRef<{ $el: HTMLElement }>('thread');

watch([() => turns.value.length, opened], async () => {
  await nextTick();
  thread.value?.$el.scrollTo({ top: thread.value.$el.scrollHeight });
});
</script>

<style scoped>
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
