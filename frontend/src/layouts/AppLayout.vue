<template>
  <q-layout view="lhh Lpr lFf">
    <q-header class="header">
      <div class="bar">
        <q-btn
          outline
          no-caps
          icon="menu"
          label="Menu"
          :aria-expanded="small ? drawerOpen : !mini"
          @click="toggleMenu"
        />
        <div class="heading">
          <div id="top-title" />
          <StatusStamp v-if="dated && journal" :status="journal.status" />
        </div>
        <DayNav v-if="dated" :date="date" :today="today" class="dates" />
        <AccountMenu v-if="store.session" :session="store.session" @quit="quit" />
      </div>
    </q-header>

    <q-drawer
      v-model="drawerOpen"
      show-if-above
      :width="280"
      :mini="folded"
      :mini-width="72"
      :breakpoint="899"
      bordered
    >
      <div class="drawer" :class="{ folded }">
        <div class="top">
          <h2 v-if="!folded" class="section-title">Menu</h2>
          <q-btn
            flat
            :icon="folded ? 'chevron_right' : 'chevron_left'"
            :aria-label="folded ? 'Déplier le menu' : 'Replier le menu'"
            @click="toggleMenu"
          />
        </div>
        <nav aria-label="Catégories">
          <template v-for="(link, i) in links" :key="link.to">
            <hr v-if="i === firstCategory" />
            <router-link
              :to="{ path: link.to, query: link.query }"
              class="entry"
              :class="{ current: link.current }"
              :aria-current="link.current ? 'page' : undefined"
            >
              <LineIcon :path="link.icon" />
              <!-- Replié : le nom reste lu par les lecteurs d'écran, et s'affiche au survol. -->
              <span class="name">{{ link.label }}</span>
              <small v-if="link.count && !folded">{{ link.count }}</small>
              <q-tooltip v-if="folded" anchor="center right" self="center left">
                {{ link.label }}
              </q-tooltip>
            </router-link>
          </template>
        </nav>
      </div>
    </q-drawer>

    <q-page-container>
      <p v-if="error || categoryStore.error" class="text-negative q-pa-md" role="alert">
        {{ error || categoryStore.error }}
      </p>
      <router-view />
      <AssistantWidget />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useQuasar } from 'quasar';
import { useRoute, useRouter } from 'vue-router';
import AccountMenu from '@/components/AccountMenu.vue';
import AssistantWidget from '@/components/assistant/AssistantWidget.vue';
import DayNav from '@/components/DayNav.vue';
import LineIcon from '@/components/LineIcon.vue';
import StatusStamp from '@/components/StatusStamp.vue';
import { useJournalPage } from '@/pages/shared/journal/composables/pages/useJournalPage';
import { useSessionStore } from '@/stores/session';
import { CATEGORY_ICONS, DAY_ICON, HISTORY_ICON, HOME_ICON, USERS_ICON } from '@/utils/categories';

const store = useSessionStore();
const route = useRoute();
const router = useRouter();
const drawerOpen = ref(false);
const error = ref('');
// La journée choisie : elle donne le nombre de lignes de chaque rubrique dans le menu.
const { categoryStore, journal, date, today, requested, lineCounts } = useJournalPage();
void categoryStore.load();

// Petit écran : le menu glisse par-dessus la page. Sinon il se replie en une colonne d'icônes.
const $q = useQuasar();
const small = computed(() => $q.screen.width <= 899);
const mini = ref(false);
const folded = computed(() => mini.value && !small.value);
function toggleMenu() {
  if (small.value) drawerOpen.value = !drawerOpen.value;
  else mini.value = !mini.value;
}

const dated = computed(() => route.path === '/' || /^\/(journal|categories)/.test(route.path));

const HISTORY_PATH = '/calendar';
const USERS_PATH = '/admin/users';

const links = computed(() => {
  const query = requested.value ? { date: requested.value } : {};
  const dayPath = requested.value ? `/journal/${requested.value}` : '/journal';
  return [
    {
      to: '/',
      query,
      label: 'Tableau de bord',
      icon: HOME_ICON,
      current: route.path === '/',
      count: 0,
    },
    {
      to: dayPath,
      query: {},
      label: requested.value ? 'Journée choisie' : 'Journée du jour',
      icon: DAY_ICON,
      current: route.path.startsWith('/journal'),
      count: 0,
    },
    {
      to: HISTORY_PATH,
      query: {},
      label: 'Historique',
      icon: HISTORY_ICON,
      current: /^\/(calendar|history)/.test(route.path),
      count: 0,
    },
    // Mêmes rôles que la route ; le serveur refuse les autres.
    ...(store.session && store.session.role !== 'agent'
      ? [
          {
            to: USERS_PATH,
            query: {},
            label: 'Utilisateurs',
            icon: USERS_ICON,
            current: route.path === USERS_PATH,
            count: 0,
          },
        ]
      : []),
    ...categoryStore.categories.map((c) => ({
      to: `/categories/${c.id}`,
      query,
      label: c.name,
      icon: CATEGORY_ICONS[c.id] ?? DAY_ICON,
      current: route.params.category === c.id,
      count: lineCounts.value[c.id] ?? 0,
    })),
  ];
});

// Un trait sépare les pages générales des rubriques.
const firstCategory = computed(() => links.value.findIndex((l) => l.to.startsWith('/categories/')));

async function quit() {
  try {
    await store.logout();
    await router.push('/login');
  } catch (e) {
    error.value = (e as Error).message;
  }
}
</script>

<style lang="scss">
.header {
  background: var(--bg);
  color: var(--text);

  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px;
    max-width: 1240px;
    margin: 0 auto;
    padding: 24px 24px 8px;
  }
  .heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
  }
  .heading {
    flex: 1;
  }
  @media (max-width: 600px) {
    .bar {
      padding: 16px 16px 0;
    }
    // Date sur la deuxième ligne, avatar en haut à droite.
    .dates {
      order: 1;
      width: 100%;
    }
  }
}
.drawer {
  min-height: 100%;
  padding: 18px 14px;
  background: var(--card);

  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    padding-left: 10px;
  }
  .top .q-btn {
    width: 44px;
    height: 44px;
    padding: 0;
  }
  .name {
    flex: 1;
  }
  &.folded .top {
    padding: 0;
  }
  &.folded .entry {
    justify-content: center;
    padding: 0;
  }
  &.folded hr {
    margin: 10px 4px;
  }
  &.folded .name {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .entry {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 44px;
    padding: 0 10px;
    margin-bottom: 3px;
    border-radius: 10px;
    color: var(--stone);
    font-weight: 600;
  }
  hr {
    margin: 10px;
    border: 0;
    border-top: 1px solid var(--rule);
  }
  small {
    font-size: 13px;
  }
  .entry:hover {
    background: var(--bg);
    color: var(--text);
    text-decoration: none;
  }
  .entry.current {
    background: var(--veil);
    color: var(--ink);
  }
}
</style>
