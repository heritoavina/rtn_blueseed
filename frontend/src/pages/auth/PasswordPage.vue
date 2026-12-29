<template>
  <q-page class="flex flex-center q-pa-md">
    <q-form class="q-gutter-md tw:w-full tw:max-w-xs" @submit="change">
      <h1 class="text-h5">Changer le mot de passe</h1>
      <q-input
        v-model="oldPassword"
        label="Ancien mot de passe"
        type="password"
        autocomplete="current-password"
        outlined
      />
      <q-input
        v-model="newPassword"
        label="Nouveau (8 caractères au moins)"
        type="password"
        autocomplete="new-password"
        outlined
      />
      <q-input
        v-model="confirmation"
        label="Confirmer le nouveau"
        type="password"
        autocomplete="new-password"
        outlined
      />
      <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
      <q-btn type="submit" color="primary" label="Enregistrer" class="full-width" no-caps />
    </q-form>
  </q-page>
</template>

<script setup lang="ts">
import { usePasswordPage } from './composables/pages/usePasswordPage';

const { oldPassword, newPassword, confirmation, error, change } = usePasswordPage();
</script>
