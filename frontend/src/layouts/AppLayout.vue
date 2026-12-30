<template>
  <q-layout view="lhh Lpr lFf">
    <q-header class="header">
      <div class="bar">
        <q-btn outline no-caps icon="menu" label="Menu" @click="drawerOpen = !drawerOpen" />
        <div class="heading">
          <div id="top-title" />
          <StatusStamp v-if="dated && journal" :status="journal.status" />
        </div>
        <DayNav v-if="dated" :date="date" :today="today" class="dates" />
      </div>
    </q-header>

    <q-drawer v-model="drawerOpen" show-if-above :width="280" :breakpoint="899" bordered>
      <div class="drawer column no-wrap">
        <div class="row items-center justify-between q-mb-sm">
          <h2 class="section-title q-pl-sm">Menu</h2>
          <q-btn
            outline
            icon="chevron_left"
            aria-label="Fermer le menu"
            @click="drawerOpen = false"
          />
        </div>
        <nav aria-label="Catégories">
          <template v-for="(link, i) in links" :key="link.to">
            <hr v-if="i === 2" />
            <router-link
              :to="{ path: link.to, query: link.query }"
              class="entry"
              :class="{ current: link.current }"
              :aria-current="link.current ? 'page' : undefined"
            >
              <LineIcon :path="link.icon" />
              <span class="col">{{ link.label }}</span>
              <small v-if="link.count">{{ link.count }}</small>
            </router-link>
          </template>
        </nav>
        <q-space />
        <div class="row items-center justify-between q-pl-sm q-pt-md">
          <span>{{ store.session?.username }}, {{ roleName }}</span>
          <q-btn flat dense round icon="logout" aria-label="Se déconnecter" @click="quit" />
        </div>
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
import { useRoute, useRouter } from 'vue-router';
import AssistantWidget from '@/components/assistant/AssistantWidget.vue';
import DayNav from '@/components/DayNav.vue';
import LineIcon from '@/components/LineIcon.vue';
import StatusStamp from '@/components/StatusStamp.vue';
import { useJournalPage } from '@/pages/shared/journal/composables/pages/useJournalPage';
import { useSessionStore } from '@/stores/session';
import { CATEGORY_ICONS, DAY_ICON, HOME_ICON } from '@/utils/categories';

const store = useSessionStore();
const route = useRoute();
const router = useRouter();
const drawerOpen = ref(false);
const error = ref('');
// La journée choisie : elle donne le nombre de lignes de chaque rubrique dans le menu.
const { categoryStore, journal, date, today, requested, lineCounts } = useJournalPage();
void categoryStore.load();

const ROLE_NAMES = { developer: 'développeur', admin: 'admin', agent: 'agent' };
const roleName = computed(() => (store.session ? ROLE_NAMES[store.session.role] : ''));
const dated = computed(() => route.path === '/' || /^\/(journal|categories)/.test(route.path));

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
  .dates {
    margin-left: auto;
  }
  @media (max-width: 600px) {
    .bar {
      padding: 16px 16px 0;
    }
    .heading {
      flex: 1;
    }
    .dates {
      width: 100%;
    }
  }
}
.drawer {
  min-height: 100%;
  padding: 18px 14px;
  background: var(--card);

  .entry {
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
