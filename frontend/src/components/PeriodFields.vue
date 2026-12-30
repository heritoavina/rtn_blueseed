<template>
  <div class="period no-print">
    <label>
      Du
      <input type="date" :value="from" :max="to" @change="send('update:from', $event)" />
    </label>
    <label>
      au
      <input type="date" :value="to" :min="from" @change="send('update:to', $event)" />
    </label>
  </div>
</template>

<script setup lang="ts">
defineProps<{ from: string; to: string }>();
const emit = defineEmits<{ 'update:from': [string]; 'update:to': [string] }>();

function send(name: 'update:from' | 'update:to', event: Event) {
  const { value } = event.target as HTMLInputElement;
  if (!value) return;
  if (name === 'update:from') emit('update:from', value);
  else emit('update:to', value);
}
</script>

<style scoped>
.period {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
}
label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--stone);
}
input {
  min-height: 44px;
  padding: 0 12px;
  border: 0;
  border-radius: 10px;
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-weight: 600;
}
input:focus {
  background: var(--veil);
  box-shadow: inset 0 -2px 0 var(--ink);
}
@media (max-width: 600px) {
  .period {
    width: 100%;
  }
  label {
    flex: 1 1 100%;
    justify-content: space-between;
  }
  input {
    flex: 0 1 240px;
  }
}
</style>
