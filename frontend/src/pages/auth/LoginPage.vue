<template>
  <q-page class="flex flex-center q-pa-md">
    <q-form class="q-gutter-md tw:w-full tw:max-w-xs" @submit="login">
      <h1 class="text-h5">rtn_blueseed</h1>
      <q-input v-model="username" label="Identifiant" autocomplete="username" outlined />
      <q-input
        v-model="password"
        label="Mot de passe"
        type="password"
        autocomplete="current-password"
        outlined
      />
      <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
      <q-btn type="submit" color="primary" label="Se connecter" class="full-width" no-caps />
    </q-form>
  </q-page>
</template>

<script setup lang="ts">
import { useLoginPage } from './composables/pages/useLoginPage';

const { username, password, error, login } = useLoginPage();
</script>
