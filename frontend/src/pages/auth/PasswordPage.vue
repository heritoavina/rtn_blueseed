<template>
  <q-page class="flex flex-center q-pa-md">
    <q-form class="sheet q-gutter-y-md" @submit="change" @keydown.enter="nextField">
      <h1 class="page-title">Changer le mot de passe</h1>
      <PasswordInput
        v-model="oldPassword"
        label="Ancien mot de passe"
        autocomplete="current-password"
      />
      <PasswordInput
        v-model="newPassword"
        label="Nouveau (8 caractères au moins)"
        autocomplete="new-password"
      />
      <PasswordInput
        v-model="confirmation"
        label="Confirmer le nouveau"
        autocomplete="new-password"
      />
      <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
      <q-btn type="submit" color="primary" label="Enregistrer" class="full-width" no-caps />
    </q-form>
  </q-page>
</template>

<script setup lang="ts">
import PasswordInput from '@/components/PasswordInput.vue';
import { nextField } from '@/utils/next-field';
import { usePasswordPage } from './composables/pages/usePasswordPage';

const { oldPassword, newPassword, confirmation, error, change } = usePasswordPage();
</script>
