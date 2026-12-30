<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="header bg-primary">
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="drawerOpen = !drawerOpen" />
        <q-space />
        <span class="tw:mr-3">{{ store.session?.username }}, {{ roleName }}</span>
        <q-btn flat dense round icon="logout" aria-label="Se déconnecter" @click="quit" />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawerOpen" show-if-above :width="240" class="drawer">
      <div class="brand"><BrandLogo />rtn</div>
      <q-list>
        <q-item v-for="link in links" :key="link.to" :to="link.to" exact active-class="current">
          <q-item-section avatar><q-icon :name="link.icon" /></q-item-section>
          <q-item-section>{{ link.label }}</q-item-section>
        </q-item>

        <q-expansion-item label="Rubriques" default-opened header-class="group">
          <q-item
            v-for="c in categoryStore.categories"
            :key="c.id"
            :to="`/categories/${c.id}`"
            :inset-level="0.5"
            active-class="current"
            dense
          >
            <q-item-section>{{ c.name }}</q-item-section>
          </q-item>
        </q-expansion-item>
      </q-list>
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
import { useRouter } from 'vue-router';
import AssistantWidget from '@/components/assistant/AssistantWidget.vue';
import BrandLogo from '@/components/BrandLogo.vue';
import { useCategoryStore } from '@/stores/category';
import { useSessionStore } from '@/stores/session';

const store = useSessionStore();
const categoryStore = useCategoryStore();
const router = useRouter();
const drawerOpen = ref(false);
const error = ref('');
void categoryStore.load();

const ROLE_NAMES = { developer: 'développeur', admin: 'admin', agent: 'agent' };
const roleName = computed(() => (store.session ? ROLE_NAMES[store.session.role] : ''));

const links = computed(() => [
  { to: '/', label: 'Tableau de bord', icon: 'dashboard' },
  { to: '/journal', label: 'Journée du jour', icon: 'today' },
  { to: '/calendar', label: 'Calendrier', icon: 'calendar_month' },
  { to: '/history', label: 'Historique', icon: 'history' },
  { to: '/history/recap', label: 'Récapitulation', icon: 'functions' },
  ...(store.session?.role === 'agent'
    ? []
    : [{ to: '/admin/users', label: 'Utilisateurs', icon: 'group' }]),
]);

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
  border-bottom: 5px solid var(--straw);
}
.drawer {
  background: var(--night);
  color: #fffbeb;
  padding: 8px;

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 10px 12px;
    font: 800 28px var(--title);
  }
  .q-item {
    border-radius: 6px;
  }
  .current {
    background: var(--ink);
    box-shadow: inset 0 -3px var(--straw);
    color: #fff;
  }
  .group {
    color: var(--straw);
    margin-top: 8px;
  }
}
</style>
