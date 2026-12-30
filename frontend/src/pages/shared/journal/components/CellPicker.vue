<!-- Case à liste du tableau. « free » : on peut aussi écrire autre chose que les choix proposés. -->
<template>
  <div class="picker" @focusout="open = false">
    <input
      v-if="free"
      :value="modelValue"
      :data-field="field"
      :aria-label="label"
      maxlength="20"
      autocomplete="off"
      role="combobox"
      aria-autocomplete="list"
      :aria-expanded="showing"
      :aria-controls="id"
      :aria-activedescendant="active"
      @focus="show"
      @click="show"
      @input="type"
      @keydown="press"
    />
    <button
      v-else
      type="button"
      class="tag"
      :class="tone"
      :aria-label="label"
      aria-haspopup="listbox"
      :aria-expanded="showing"
      :aria-controls="id"
      :aria-activedescendant="active"
      @click="open ? (open = false) : show()"
      @keydown="press"
    >
      <slot />
      <q-icon name="expand_more" size="16px" />
    </button>
    <q-menu
      :model-value="showing"
      no-parent-event
      no-focus
      no-refocus
      anchor="bottom left"
      self="top left"
      :offset="[0, 4]"
      transition-duration="120"
      class="picker-menu"
      @update:model-value="(v: boolean) => (open = v)"
    >
      <!-- Le curseur reste dans la case : la ligne n'est pas quittée. -->
      <ul :id="id" role="listbox" :aria-label="title" @mousedown.prevent>
        <li
          v-for="(o, i) in shown"
          :id="`${id}-${i}`"
          :key="o.value"
          role="option"
          :aria-selected="o.value === modelValue"
          :class="[o.tone, { at: i === at }]"
          @mousemove="at = i"
          @click="pick(o.value)"
        >
          <span>{{ o.label }}</span>
          <q-icon v-if="o.value === modelValue" name="check" size="18px" />
        </li>
      </ul>
    </q-menu>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue';

const props = defineProps<{
  modelValue: string;
  options: { value: string; label: string; tone?: string }[];
  label: string;
  title: string;
  field?: string;
  free?: boolean;
  tone?: string;
}>();
const emit = defineEmits<{ 'update:modelValue': [string]; move: [KeyboardEvent] }>();

const id = useId();
const open = ref(false);
const typing = ref(false);
const at = ref(-1);

// Le filtre ne sert que pendant la frappe : rouvrir la liste montre tous les choix.
const shown = computed(() => {
  const wanted = props.modelValue.trim().toLowerCase();
  if (!typing.value || !wanted) return props.options;
  return props.options.filter((o) => o.label.toLowerCase().includes(wanted));
});
const showing = computed(() => open.value && shown.value.length > 0);
const active = computed(() => (showing.value && at.value >= 0 ? `${id}-${at.value}` : undefined));

function show() {
  if (open.value) return;
  typing.value = false;
  at.value = -1;
  open.value = true;
}

function type(event: Event) {
  typing.value = true;
  open.value = true;
  at.value = -1;
  emit('update:modelValue', (event.target as HTMLInputElement).value);
}

function pick(value: string) {
  emit('update:modelValue', value);
  open.value = false;
}

function press(event: KeyboardEvent) {
  const { key } = event;
  if (event.isComposing) return;
  if (showing.value) {
    const chosen = shown.value[at.value];
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      const count = shown.value.length;
      at.value =
        key === 'ArrowDown' ? (at.value + 1) % count : (Math.max(at.value, 0) - 1 + count) % count;
      return;
    }
    if (chosen && (key === 'Enter' || (key === ' ' && !props.free))) {
      event.preventDefault();
      pick(chosen.value);
      return;
    }
    if (key === 'Escape') {
      // Ferme la liste sans annuler la ligne.
      event.stopPropagation();
      open.value = false;
      return;
    }
  } else if (!props.free && (key === 'ArrowDown' || key === 'ArrowUp')) {
    event.preventDefault();
    show();
    return;
  }
  if (props.free) emit('move', event);
}
</script>

<style>
/* La liste est affichée hors du composant : style global. */
.picker-menu {
  min-width: 148px !important;
  padding: 6px;
  border: 1px solid var(--rule);
  border-radius: 12px;
  box-shadow: 0 10px 28px rgb(94 58 102 / 16%);
}
.picker-menu ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.picker-menu li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 38px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
}
.picker-menu li.in {
  color: #17683f;
}
.picker-menu li.out {
  color: #b3261e;
}
.picker-menu li[aria-selected='true'] {
  font-weight: 700;
}
.picker-menu li.at {
  background: var(--veil);
}
@media (pointer: coarse) {
  .picker-menu li {
    min-height: 44px;
  }
}
</style>
