<template>
  <q-dialog v-model="open">
    <q-card>
      <q-card-section>
        <h2 class="section-title">{{ title }}</h2>
        <slot />
      </q-card-section>
      <q-card-actions align="right">
        <q-btn v-close-popup outline label="Annuler" no-caps />
        <q-btn
          v-close-popup
          unelevated
          :color="danger ? 'negative' : 'primary'"
          :label="action"
          no-caps
          @click="emit('confirm')"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
const open = defineModel<boolean>({ required: true });
defineProps<{ title: string; action: string; danger?: boolean }>();
const emit = defineEmits<{ confirm: [] }>();
</script>
