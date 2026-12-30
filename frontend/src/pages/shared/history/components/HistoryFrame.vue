<!-- Le registre : une seule carte, ses onglets en tête, puis les outils et le contenu de l'onglet. -->
<template>
  <q-page class="column-page">
    <PageTitle>Historique</PageTitle>
    <section class="panel">
      <nav ref="nav" class="tabs no-print" aria-label="Historique">
        <router-link
          v-for="t in tabs"
          :key="t.to"
          :to="t.to"
          :class="{ current: route.path === t.to }"
          :aria-current="route.path === t.to ? 'page' : undefined"
          >{{ t.label }}</router-link
        >
      </nav>
      <div class="panel-bar no-print"><slot name="tools" /></div>
      <p v-if="error" class="error text-negative" role="alert">{{ error }}</p>
      <q-spinner v-else-if="loading" size="2em" class="wait" />
      <slot v-if="!loading" />
    </section>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue';
import { useRoute } from 'vue-router';
import PageTitle from '@/components/PageTitle.vue';
import { useSessionStore } from '@/stores/session';

defineProps<{ error: string; loading: boolean }>();
const route = useRoute();
const store = useSessionStore();
// Sur téléphone, les onglets défilent : l'onglet ouvert reste visible.
const nav = useTemplateRef('nav');
onMounted(() => nav.value?.querySelector('.current')?.scrollIntoView({ block: 'nearest' }));
const tabs = computed(() => [
  { to: '/calendar', label: 'Calendrier' },
  { to: '/history', label: 'Journées' },
  { to: '/history/recap', label: 'Récapitulation' },
  // Mêmes rôles que la route ; le serveur refuse les autres.
  ...(store.session && store.session.role !== 'agent'
    ? [{ to: '/history/changes', label: 'Modifications' }]
    : []),
]);
</script>

<style scoped>
.panel {
  overflow: hidden;
}
.tabs {
  display: flex;
  padding: 0 8px;
  overflow-x: auto;
  border-bottom: 1px solid var(--rule);
}
.tabs a {
  display: flex;
  flex: none;
  align-items: center;
  min-height: 54px;
  padding: 0 14px;
  color: var(--stone);
  font-size: 16px;
  font-weight: 600;
}
.tabs a:hover {
  color: var(--text);
  text-decoration: none;
}
/* Même repère que le champ actif : le trait violet en bas. */
.tabs a.current {
  color: var(--ink);
  font-weight: 700;
  box-shadow: inset 0 -3px 0 var(--ink);
}
.tabs a:focus-visible {
  outline-offset: -4px;
}
.panel-bar {
  min-height: 76px;
}
.error {
  margin: 0;
  padding: 0 20px 20px;
}
.wait {
  display: block;
  margin: 24px auto 48px;
}
@media (max-width: 600px) {
  .tabs {
    padding: 0;
  }
  .tabs a {
    padding: 0 11px;
    font-size: 15px;
  }
  .panel-bar {
    padding: 16px;
  }
}
</style>
