<template>
  <div class="row q-gutter-sm no-print">
    <q-input
      :model-value="from"
      type="date"
      label="Du"
      stack-label
      dense
      outlined
      @update:model-value="(v) => v && emit('update:from', String(v))"
    />
    <q-input
      :model-value="to"
      type="date"
      label="Au"
      stack-label
      dense
      outlined
      @update:model-value="(v) => v && emit('update:to', String(v))"
    />
  </div>
</template>

<script setup lang="ts">
defineProps<{ from: string; to: string }>();
const emit = defineEmits<{ 'update:from': [string]; 'update:to': [string] }>();
</script>
