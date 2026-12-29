<template>
  <q-layout view="lHh Lpr lFf">
    <q-header bordered class="bg-white text-dark">
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="drawerOpen = !drawerOpen" />
        <q-toolbar-title>rtn_blueseed</q-toolbar-title>
        <span class="tw:mr-2">{{ store.session?.username }}</span>
        <q-btn flat dense round icon="logout" aria-label="Se déconnecter" @click="quit" />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawerOpen" show-if-above bordered>
      <q-list>
        <q-item v-for="link in links" :key="link.to" :to="link.to" exact>
          <q-item-section avatar><q-icon :name="link.icon" /></q-item-section>
          <q-item-section>{{ link.label }}</q-item-section>
        </q-item>

        <q-item-label header>Rubriques</q-item-label>
        <q-item
          v-for="c in categoryStore.categories"
          :key="c.id"
          :to="`/categories/${c.id}`"
          :inset-level="0.5"
        >
          <q-item-section>{{ c.name }}</q-item-section>
        </q-item>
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
import { useCategoryStore } from '@/stores/category';
import { useSessionStore } from '@/stores/session';

const store = useSessionStore();
const categoryStore = useCategoryStore();
const router = useRouter();
const drawerOpen = ref(false);
const error = ref('');
void categoryStore.load();

const links = computed(() => [
  { to: '/', label: 'Tableau de bord', icon: 'dashboard' },
  { to: '/journal', label: 'Journée du jour', icon: 'today' },
  { to: '/calendar', label: 'Calendrier', icon: 'calendar_month' },
  { to: '/history', label: 'Historique', icon: 'history' },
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
