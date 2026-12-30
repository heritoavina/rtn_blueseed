<template>
  <q-form ref="form" class="row q-col-gutter-sm q-mt-md" @submit="submit">
    <q-input
      ref="labelField"
      v-model="label"
      class="col-12 col-sm-3"
      label="Libellé"
      outlined
      dense
      :rules="[required]"
    />
    <q-input
      v-model="amount"
      class="col-12 col-sm-2"
      label="Montant (Ar)"
      inputmode="numeric"
      outlined
      dense
      :rules="[positiveInteger]"
    />
    <q-select
      v-model="direction"
      class="col-12 col-sm-2"
      label="Étiquette"
      :options="DIRECTIONS"
      emit-value
      map-options
      outlined
      dense
      :rules="[required]"
    />
    <q-input v-model="note" class="col-12 col-sm-3" label="Observation" outlined dense />
    <div class="col-12 col-sm-2">
      <q-btn
        type="submit"
        :loading="sending"
        color="primary"
        :label="id === undefined ? 'Ajouter' : 'Enregistrer'"
        no-caps
      />
      <q-btn v-if="id !== undefined" flat label="Annuler" no-caps @click="reset" />
    </div>
  </q-form>
</template>

<script setup lang="ts">
import { nextTick, ref, useTemplateRef, watch } from 'vue';
import type { QForm, QInput } from 'quasar';
import type { Direction, Operation, OperationInput } from '@/types/journal';
import { stripSpaces, useOperationForm } from '../composables/components/useOperationForm';

const props = defineProps<{
  categoryId: string;
  defaultDirection: Direction | null;
  ids: number[];
  save: (input: OperationInput, id?: number) => Promise<boolean>;
}>();

const DIRECTIONS = [
  { value: 'in', label: 'Entrée (+)' },
  { value: 'out', label: 'Sortie (−)' },
  { value: 'neutral', label: 'Neutre' },
];

const required = (v: string | null) => !!v?.trim() || 'Obligatoire';
const positiveInteger = (v: string) =>
  /^[1-9]\d*$/.test(stripSpaces(v)) || 'Nombre entier supérieur à zéro';

const form = useTemplateRef<QForm>('form');
const labelField = useTemplateRef<QInput>('labelField');
const { id, label, amount, note, direction, reset, edit, input } = useOperationForm(
  () => props.categoryId,
  () => props.defaultDirection,
);
const sending = ref(false);

// La ligne en cours de modification a disparu (ici ou sur un autre écran).
watch(
  () => props.ids,
  (ids) => {
    if (id.value !== undefined && !ids.includes(id.value)) reset();
  },
);

// Entrée enregistre la ligne puis en ouvre une nouvelle, sans quitter le clavier.
async function submit() {
  const values = input();
  if (!values || sending.value) return;
  sending.value = true;
  const done = await props.save(values, id.value);
  sending.value = false;
  if (!done) return;
  reset();
  await nextTick();
  form.value?.resetValidation();
  labelField.value?.focus();
}

defineExpose({ edit: (o: Operation) => edit(o), focus: () => labelField.value?.focus() });
</script>
