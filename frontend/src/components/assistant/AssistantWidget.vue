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
      :style="$q.screen.lt.sm ? '' : 'width: 360px; height: 500px; max-height: 80vh'"
    >
      <q-card-section class="row items-center q-py-sm bg-primary text-white">
        <div class="col text-subtitle1">Assistant</div>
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
          <div style="white-space: pre-wrap">{{ turn.text }}</div>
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
import { nextTick, ref, useTemplateRef, watch } from 'vue';
import { useAssistant } from '@/composables/useAssistant';

// La fenêtre vit dans le cadre : la conversation reste en changeant de page, et s'efface à la déconnexion.
const opened = ref(false);
const { turns, draft, waiting, error, send } = useAssistant();
const thread = useTemplateRef<{ $el: HTMLElement }>('thread');

watch([() => turns.value.length, opened], async () => {
  await nextTick();
  thread.value?.$el.scrollTo({ top: thread.value.$el.scrollHeight });
});
</script>
