<template>
  <q-page class="column-page">
    <div class="page-head">
      <PageTitle>Utilisateurs</PageTitle>
      <q-btn color="primary" icon="add" label="Nouveau compte" no-caps @click="openForm" />
    </div>
    <p v-if="error && !dialog" class="text-negative" role="alert">{{ error }}</p>
    <q-spinner v-if="!users && !error" size="2em" />

    <div v-else-if="users" class="scroll-x">
      <table class="ledger">
        <thead>
          <tr>
            <th>Identifiant</th>
            <th>Rôle</th>
            <th>État</th>
            <th />
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.id">
            <td>{{ u.username }}</td>
            <td>{{ ROLE_NAMES[u.role] }}</td>
            <td>{{ u.isActive ? 'Actif' : 'Désactivé' }}</td>
            <td class="num">
              <q-btn
                v-if="canManage(u)"
                flat
                no-caps
                :color="u.isActive ? 'negative' : 'primary'"
                :label="u.isActive ? 'Désactiver' : 'Réactiver'"
                :aria-label="`${u.isActive ? 'Désactiver' : 'Réactiver'} ${u.username}`"
                @click="toggle(u)"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <q-dialog v-model="dialog" :persistent="!!created">
      <q-card class="tw:w-full tw:max-w-sm">
        <template v-if="created">
          <q-card-section>
            <h2 class="section-title">Compte {{ created.username }} créé</h2>
            <p>Mot de passe provisoire, affiché cette seule fois :</p>
            <p class="password">{{ created.temporaryPassword }}</p>
          </q-card-section>
          <q-card-actions align="right">
            <q-btn
              color="primary"
              label="J’ai noté le mot de passe"
              no-caps
              @click="dialog = false"
            />
          </q-card-actions>
        </template>
        <q-form v-else @submit="submit">
          <q-card-section class="q-gutter-y-sm">
            <h2 class="section-title">Nouveau compte</h2>
            <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
            <q-input v-model="username" label="Identifiant" outlined autofocus />
            <q-select
              v-model="role"
              :options="roles.map((r) => ({ value: r, label: ROLE_NAMES[r] }))"
              emit-value
              map-options
              label="Rôle"
              outlined
            />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn v-close-popup flat label="Annuler" no-caps />
            <q-btn type="submit" color="primary" label="Créer le compte" no-caps />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import PageTitle from '@/components/PageTitle.vue';
import { ref, watch } from 'vue';
import type { Role } from '@/types/auth';
import { useUsersPage } from './composables/pages/useUsersPage';

const ROLE_NAMES = { developer: 'Développeur', admin: 'Admin', agent: 'Agent' };
const { users, error, created, roles, canManage, create, toggle } = useUsersPage();
const dialog = ref(false);
const username = ref('');
const role = ref<Role>('agent');

function openForm() {
  username.value = '';
  role.value = 'agent';
  error.value = '';
  dialog.value = true;
}
const submit = () => create(username.value, role.value);
// Le mot de passe provisoire ne reste pas en mémoire après la fermeture.
watch(dialog, (open) => !open && (created.value = null));
</script>

<style scoped>
.password {
  font: 700 22px monospace;
  user-select: all;
}
</style>
