<template>
  <q-page class="flex flex-center q-pa-md">
    <q-form class="sheet q-gutter-y-md" @submit="login" @keydown.enter="nextField">
      <div class="text-center text-primary">
        <h1 class="page-title">Comptes du jour</h1>
      </div>
      <q-input v-model="username" label="Identifiant" autocomplete="username" outlined />
      <PasswordInput v-model="password" label="Mot de passe" autocomplete="current-password" />
      <p v-if="error" class="text-negative" role="alert">{{ error }}</p>
      <q-btn type="submit" color="primary" label="Se connecter" class="full-width" no-caps />
    </q-form>
  </q-page>
</template>

<script setup lang="ts">
import PasswordInput from '@/components/PasswordInput.vue';
import { nextField } from '@/utils/next-field';
import { useLoginPage } from './composables/pages/useLoginPage';

const { username, password, error, login } = useLoginPage();
</script>
