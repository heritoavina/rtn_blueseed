<template>
  <q-page class="flex flex-center q-pa-md">
    <q-form class="sheet q-gutter-y-md" @submit="login">
      <div class="text-center text-primary">
        <BrandLogo :size="88" />
        <h1 class="page-title">Comptes du jour</h1>
      </div>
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
import BrandLogo from '@/components/BrandLogo.vue';
import { useLoginPage } from './composables/pages/useLoginPage';

const { username, password, error, login } = useLoginPage();
</script>
