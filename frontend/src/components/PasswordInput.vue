<template>
  <q-input v-model="model" :type="visible ? 'text' : 'password'" outlined>
    <template #append>
      <q-btn
        flat
        round
        dense
        type="button"
        :icon="visible ? 'visibility_off' : 'visibility'"
        :aria-label="visible ? 'Masquer la saisie' : 'Afficher la saisie'"
        :aria-pressed="visible"
        @click="visible = !visible"
      />
    </template>
  </q-input>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const model = defineModel<string>({ required: true });
const visible = ref(false);
</script>
