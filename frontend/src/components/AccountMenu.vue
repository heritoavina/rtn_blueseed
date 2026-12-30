<template>
  <q-btn
    round
    unelevated
    color="primary"
    class="avatar"
    :aria-label="`Mon compte, ${session.username}`"
  >
    {{ session.username.charAt(0).toUpperCase() }}
    <q-menu anchor="bottom right" self="top right" :offset="[0, 8]" class="account">
      <p>
        <strong>{{ session.username }}</strong>
        <span>{{ ROLE_NAMES[session.role] }}</span>
      </p>
      <q-list>
        <q-item v-close-popup clickable @click="confirming = true">
          <q-item-section avatar><q-icon name="logout" size="20px" /></q-item-section>
          <q-item-section>Déconnexion</q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>
  <ConfirmDialog
    v-model="confirming"
    title="Quitter votre session ?"
    action="Se déconnecter"
    @confirm="emit('quit')"
  >
    <p>Il faudra saisir de nouveau votre identifiant et votre mot de passe.</p>
  </ConfirmDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { Session } from '@/types/auth';
import ConfirmDialog from './ConfirmDialog.vue';

defineProps<{ session: Session }>();
const emit = defineEmits<{ quit: [] }>();
const confirming = ref(false);
const ROLE_NAMES = { developer: 'Développeur', admin: 'Admin', agent: 'Agent' };
</script>

<style scoped>
.avatar.q-btn {
  width: 44px;
  min-width: 44px;
  height: 44px;
  min-height: 44px;
  font-size: 18px;
  font-weight: 700;
}
.account p {
  display: flex;
  flex-direction: column;
  min-width: 200px;
  margin: 0;
  padding: 14px 16px 12px;
  border-bottom: 1px solid var(--rule);
}
.account span {
  font-size: 14px;
  color: var(--stone);
}
.account .q-item {
  min-height: 48px;
}
.account .q-item__section--avatar {
  min-width: 0;
  padding-right: 12px;
}
</style>
