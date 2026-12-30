<template>
  <q-page class="column-page">
    <PageTitle>Utilisateurs</PageTitle>
    <p v-if="error && !dialog" class="text-negative" role="alert">{{ error }}</p>
    <q-spinner v-if="!users && !error" size="2em" />

    <div v-else-if="users" class="panel">
      <div class="bar">
        <h2 class="section-title">
          {{ users.length }} {{ users.length > 1 ? 'comptes' : 'compte' }}
        </h2>
        <q-btn
          color="primary"
          icon="person_add"
          label="Nouveau compte"
          no-caps
          unelevated
          @click="openForm"
        />
      </div>

      <section v-for="g in groups" :key="g.role" :aria-labelledby="`role-${g.role}`">
        <header>
          <h3 :id="`role-${g.role}`">{{ ROLES[g.role].one }}</h3>
          <p>{{ ROLES[g.role].can }}</p>
        </header>
        <ul>
          <li v-for="u in g.users" :key="u.id" :class="{ off: !u.isActive }">
            <span class="initial" aria-hidden="true">{{ u.username[0]!.toUpperCase() }}</span>
            <div class="who">
              <strong>{{ u.username }}</strong>
              <span v-if="u.username === me">C’est vous</span>
            </div>
            <span class="state" :class="stateOf(u).tone">{{ stateOf(u).text }}</span>
            <div class="actions">
              <template v-if="canManage(u)">
                <q-btn
                  v-if="u.isActive"
                  flat
                  no-caps
                  color="primary"
                  icon="key"
                  label="Nouveau mot de passe"
                  :aria-label="`Nouveau mot de passe pour ${u.username}`"
                  @click="toReset = u"
                />
                <q-btn
                  flat
                  no-caps
                  :color="u.isActive ? 'negative' : 'primary'"
                  :label="u.isActive ? 'Désactiver' : 'Réactiver'"
                  :aria-label="`${u.isActive ? 'Désactiver' : 'Réactiver'} ${u.username}`"
                  @click="toggle(u)"
                />
              </template>
            </div>
          </li>
          <li v-if="!g.users.length" class="none">
            Aucun compte. Créez-en un avec « Nouveau compte ».
          </li>
        </ul>
      </section>
    </div>

    <ConfirmDialog
      :model-value="!!toReset"
      :title="`Nouveau mot de passe pour ${toReset?.username} ?`"
      action="Créer le mot de passe"
      @update:model-value="toReset = null"
      @confirm="confirmReset"
    >
      <p>
        L’ancien ne marchera plus et la session ouverte sera fermée. Vous recevrez un mot de passe
        provisoire à transmettre.
      </p>
    </ConfirmDialog>

    <q-dialog v-model="dialog" :persistent="!!issued">
      <q-card>
        <template v-if="issued">
          <q-card-section>
            <h2 class="section-title">
              {{
                issued.isNew
                  ? `Compte ${issued.username} créé`
                  : `Nouveau mot de passe pour ${issued.username}`
              }}
            </h2>
            <p>Mot de passe provisoire, affiché cette seule fois :</p>
            <div class="password">
              <output>{{ issued.temporaryPassword }}</output>
              <q-btn
                flat
                no-caps
                color="primary"
                :icon="copied ? 'check' : 'content_copy'"
                :label="copied ? 'Copié' : 'Copier'"
                @click="copy"
              />
            </div>
            <p>
              Donnez-le à {{ issued.username }}. À la prochaine connexion, l’application lui fera
              choisir son propre mot de passe.
            </p>
          </q-card-section>
          <q-card-actions align="right">
            <q-btn
              color="primary"
              label="J’ai noté le mot de passe"
              no-caps
              unelevated
              @click="dialog = false"
            />
          </q-card-actions>
        </template>
        <q-form v-else @submit="create(username, role)">
          <q-card-section>
            <h2 class="section-title">Nouveau compte</h2>
            <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
            <q-input
              v-model="username"
              label="Identifiant"
              hint="Au moins 3 caractères : minuscules, chiffres, point, tiret."
              autocomplete="off"
              outlined
              autofocus
            />
            <fieldset>
              <legend>Rôle</legend>
              <label v-for="r in roles" :key="r" :class="{ chosen: role === r }">
                <input v-model="role" type="radio" name="role" :value="r" />
                <span>
                  <strong>{{ ROLES[r].one }}</strong>
                  {{ ROLES[r].can }}
                </span>
              </label>
            </fieldset>
          </q-card-section>
          <q-card-actions align="right">
            <q-btn v-close-popup outline label="Annuler" no-caps />
            <q-btn type="submit" color="primary" label="Créer le compte" no-caps unelevated />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { copyToClipboard } from 'quasar';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import PageTitle from '@/components/PageTitle.vue';
import type { Role } from '@/types/auth';
import type { UserRow } from '@/types/user';
import { useUsersPage } from './composables/pages/useUsersPage';

const ROLES: Record<Role, { one: string; can: string }> = {
  agent: { one: 'Agent', can: 'Saisit les lignes et valide la journée.' },
  admin: {
    one: 'Admin',

    can: 'Saisit, valide, et gère les comptes des agents.',
  },
  developer: {
    one: 'Développeur',

    can: 'Consulte sans saisir, et gère les comptes des admins et des agents.',
  },
};

const { me, users, error, issued, roles, canManage, create, resetPassword, toggle } =
  useUsersPage();

const groups = computed(() =>
  (['admin', 'developer', 'agent'] as const).map((role) => ({
    role,
    users: users.value?.filter((u) => u.role === role) ?? [],
  })),
);

/** Ce que l'admin veut savoir : cette personne peut-elle entrer ? */
function stateOf(u: UserRow) {
  if (!u.isActive) return { text: 'Désactivé', tone: '' };
  if (u.isLocked) return { text: 'Bloqué, trop d’essais', tone: 'bad' };
  if (u.mustChangePassword) return { text: 'Mot de passe provisoire', tone: 'wait' };
  return { text: 'Actif', tone: 'good' };
}

const dialog = ref(false);
const username = ref('');
const role = ref<Role>('agent');
function openForm() {
  username.value = '';
  role.value = 'agent';
  error.value = '';
  dialog.value = true;
}

const toReset = ref<UserRow | null>(null);
async function confirmReset() {
  if (toReset.value && (await resetPassword(toReset.value))) dialog.value = true;
}

const copied = ref(false);
async function copy() {
  await copyToClipboard(issued.value!.temporaryPassword).then(
    () => (copied.value = true),
    () => undefined, // Copie refusée par le navigateur : le mot de passe reste à l'écran.
  );
}
// Le mot de passe provisoire ne reste pas en mémoire après la fermeture.
watch(dialog, (open) => {
  if (open) return;
  issued.value = null;
  copied.value = false;
});
</script>

<style scoped>
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
}
.bar .q-btn {
  min-height: 44px;
}
/* Le rôle à gauche, les personnes à droite : la règle se lit en face de ceux qu'elle concerne. */
section:last-child {
  border-radius: 0 0 12px 12px;
  overflow: hidden;
}
section {
  display: grid;
  grid-template-columns: 250px 1fr;
  border-top: 1px solid var(--rule);
}
header {
  padding: 20px;
  background: var(--paper);
  border-right: 1px solid var(--rule);
}
h3 {
  margin: 0 0 4px;
  color: var(--ink);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.3;
}
header p {
  margin: 0;
  color: var(--stone);
  font-size: 14px;
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  display: grid;
  grid-template-columns: 40px minmax(90px, 1fr) 190px 320px;
  align-items: center;
  gap: 14px;
  min-height: 68px;
  padding: 10px 12px 10px 20px;
}
li + li {
  border-top: 1px solid var(--rule);
}
.initial {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--veil);
  color: var(--ink);
  font-weight: 700;
}
.who {
  display: flex;
  flex-direction: column;
  overflow-wrap: anywhere;
}
.who span {
  color: var(--stone);
  font-size: 13px;
}
.state {
  justify-self: start;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--bg);
  color: var(--stone);
  font-size: 13px;
  font-weight: 700;
}
.state.good {
  background: #e3f3e9;
  color: #17683f;
}
.state.wait {
  background: #fde6db;
  color: #8a3a14;
}
.state.bad {
  background: #fbe7e5;
  color: #b3261e;
}
.actions {
  display: flex;
  justify-content: flex-end;
}
.actions .q-btn {
  min-height: 44px;
  padding: 0 10px;
}
.off .initial {
  background: var(--bg);
  color: var(--stone);
}
.off strong {
  color: var(--stone);
}
li.none {
  display: flex;
  color: var(--stone);
}
.password {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 12px 0 16px;
  padding: 10px 10px 10px 18px;
  border-radius: 10px;
  background: var(--veil);
}
.password output {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.04em;
  overflow-wrap: anywhere;
  user-select: all;
}
fieldset {
  display: grid;
  gap: 8px;
  margin: 20px 0 0;
  padding: 0;
  border: 0;
}
legend {
  margin-bottom: 8px;
  font-weight: 700;
}
fieldset label {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--bg);
  cursor: pointer;
}
fieldset label.chosen {
  background: var(--veil);
  box-shadow: inset 0 0 0 2px var(--ink);
}
fieldset label input {
  width: 18px;
  height: 18px;
  margin: 2px 0 0;
  accent-color: var(--ink);
}
fieldset label strong {
  display: block;
}
@media (max-width: 1180px) {
  li {
    grid-template-columns: 40px 1fr auto;
  }
  .actions {
    grid-column: 2 / -1;
    justify-content: flex-start;
    margin-left: -10px;
  }
  .actions:empty {
    display: none;
  }
}
@media (max-width: 700px) {
  section {
    grid-template-columns: 1fr;
  }
  header {
    padding: 14px 16px;
    border-right: 0;
    border-bottom: 1px solid var(--rule);
  }
  li {
    padding: 12px 16px;
  }
  .state {
    grid-column: 2 / -1;
    grid-row: 2;
  }
  /* Les deux actions tiennent sur une ligne. */
  .actions :deep(.q-icon) {
    display: none;
  }
}
</style>
