<template>
  <section class="panel">
    <div class="bar">
      <h2 class="section-title">Lignes</h2>
      <input
        v-model="search"
        type="search"
        placeholder="Rechercher un libellé"
        aria-label="Rechercher un libellé"
        class="search"
      />
      <q-btn
        v-if="!readOnly"
        color="primary"
        icon="add"
        label="Ajouter une ligne"
        no-caps
        unelevated
        @click="addLine"
      />
    </div>

    <div class="scroll-x">
      <table ref="table" class="lines">
        <thead>
          <tr>
            <th class="rank">N°</th>
            <th>Libellé</th>
            <th class="qty">Quantité</th>
            <th class="unit">Unité</th>
            <th class="sense">Sens</th>
            <th class="num">Montant (Ar)</th>
            <th v-if="!readOnly" class="del"><span class="tw:sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="{ line, rank } in shown"
            :key="line.key"
            :data-key="line.key"
            :data-id="line.id"
            :class="{ dirty: line.dirty && !isBlank(line.values), saved: line.state === 'saved' }"
            @keydown.esc="cancel(line)"
            @focusout="leave($event, line.key)"
          >
            <td class="rank">{{ rank }}</td>
            <template v-if="readOnly">
              <td>{{ line.values.label }}</td>
              <td class="qty">{{ line.values.quantity }}</td>
              <td>{{ line.values.unit }}</td>
              <td class="sense">
                <span class="tag" :class="line.values.direction">{{
                  TAGS[line.values.direction!]
                }}</span>
              </td>
              <td class="num">{{ line.values.amount }}</td>
            </template>
            <template v-else>
              <td>
                <input
                  data-field="label"
                  aria-label="Libellé"
                  maxlength="200"
                  :value="line.values.label"
                  :aria-invalid="line.tried && !line.values.label.trim()"
                  @input="set(line, 'label', text($event))"
                  @keydown="move($event, line.key)"
                />
              </td>
              <td>
                <input
                  data-field="quantity"
                  class="num"
                  aria-label="Quantité"
                  inputmode="decimal"
                  :value="line.values.quantity"
                  :aria-invalid="!validQuantity(line.values.quantity)"
                  @input="set(line, 'quantity', text($event))"
                  @keydown="move($event, line.key)"
                />
              </td>
              <td>
                <CellPicker
                  free
                  field="unit"
                  label="Unité"
                  title="Choix d’unité"
                  :model-value="line.values.unit"
                  :options="UNIT_OPTIONS"
                  @update:model-value="(v) => set(line, 'unit', v)"
                  @move="move($event, line.key)"
                />
              </td>
              <td class="sense">
                <span
                  v-if="defaultDirection"
                  class="tag"
                  :class="line.values.direction"
                  title="Toujours le même sens dans cette rubrique"
                >
                  {{ SHORT[line.values.direction!] }}<em>{{ NAMES[line.values.direction!] }}</em>
                </span>
                <CellPicker
                  v-else
                  :tone="line.values.direction ?? (line.tried ? 'missing' : 'choose')"
                  :label="`Sens : ${line.values.direction ? TAGS[line.values.direction] : 'à choisir'}. Changer`"
                  title="Choix du sens"
                  :model-value="line.values.direction ?? ''"
                  :options="DIRECTION_OPTIONS"
                  @update:model-value="(v) => setDirection(line, v as Direction)"
                >
                  <span v-if="line.values.direction">
                    {{ SHORT[line.values.direction] }}<em>{{ NAMES[line.values.direction] }}</em>
                  </span>
                  <span v-else>?<em> À choisir</em></span>
                </CellPicker>
              </td>
              <td>
                <input
                  data-field="amount"
                  class="num"
                  aria-label="Montant"
                  inputmode="numeric"
                  :value="line.values.amount"
                  :aria-invalid="wrongAmount(line)"
                  @input="set(line, 'amount', text($event))"
                  @keydown="move($event, line.key)"
                />
              </td>
              <td class="del">
                <q-spinner v-if="line.state === 'saving'" size="20px" color="primary" />
                <q-icon
                  v-else-if="line.state === 'saved'"
                  name="check_circle"
                  size="22px"
                  color="positive"
                />
                <q-btn
                  v-else-if="line.dirty && !isBlank(line.values)"
                  round
                  dense
                  unelevated
                  color="primary"
                  icon="check"
                  size="12px"
                  :aria-label="`Enregistrer ${line.values.label || 'la ligne'}`"
                  @click="commit(line.key)"
                />
                <q-btn
                  class="trash"
                  flat
                  round
                  dense
                  icon="delete_outline"
                  size="12px"
                  color="secondary"
                  :aria-label="`Supprimer ${line.values.label || 'la ligne vide'}`"
                  @click="ask(line)"
                />
              </td>
            </template>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-if="!shown.length" class="empty">
      {{ lines.length ? 'Aucun libellé ne correspond à cette recherche.' : 'Aucune ligne.' }}
    </p>
    <div class="foot">
      <span v-if="problem" class="text-negative" role="alert">{{ problem }}</span>
      <span v-else-if="!readOnly" role="status">
        <template v-if="unsaved.length">
          {{ unsaved.length }} ligne(s) à enregistrer : Entrée ou ✓ enregistre, Échap annule.
        </template>
        <template v-else-if="operations.length">Toutes les lignes sont enregistrées.</template>
        <template v-else>Ajoutez une ligne : elle s’enregistre avec Entrée ou ✓.</template>
      </span>
      <q-space />
      <strong class="total">
        {{ onlyNeutral(totals) ? 'Total neutre' : 'Total' }} : {{ categoryTotal(totals) }} Ar
      </strong>
    </div>

    <ConfirmDialog
      :model-value="!!toDelete"
      title="Supprimer cette ligne ?"
      action="Supprimer"
      danger
      @update:model-value="toDelete = null"
      @confirm="confirmDelete"
    >
      <p>
        <strong>{{ toDelete?.values.label }}</strong>, {{ toDelete?.values.amount }} Ar. Cette
        suppression est définitive.
      </p>
    </ConfirmDialog>
    <ConfirmDialog
      :model-value="asking"
      title="Quitter sans enregistrer ?"
      action="Quitter sans enregistrer"
      danger
      @update:model-value="reply(false)"
      @confirm="reply(true)"
    >
      <p>{{ problem || 'Une ligne n’est pas encore enregistrée.' }}</p>
    </ConfirmDialog>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import type { Direction, Operation, OperationInput, Totals } from '@/types/journal';
import { categoryTotal, onlyNeutral } from '@/utils/totals';
import { UNITS } from '@/utils/categories';
import CellPicker from './CellPicker.vue';
import {
  isBlank,
  type Line,
  missing,
  useLineSheet,
  validAmount,
  validQuantity,
} from '../composables/components/useLineSheet';
import { useUnsavedGuard } from '../composables/components/useUnsavedGuard';

const props = defineProps<{
  sheet: string;
  categoryId: string;
  defaultDirection: Direction | null;
  operations: Operation[];
  totals: Totals | undefined;
  readOnly: boolean;
  save: (input: OperationInput, id?: number) => Promise<boolean>;
  remove: (id: number) => Promise<boolean>;
}>();

const TAGS = { in: '+ Entrée', out: '− Sortie', neutral: 'Neutre' };
// Sur téléphone, seul le signe reste visible.
const SHORT = { in: '+', out: '−', neutral: 'N' };
const NAMES = { in: ' Entrée', out: ' Sortie', neutral: 'eutre' };

const UNIT_OPTIONS = UNITS.map((u) => ({ value: u, label: u }));
const DIRECTION_OPTIONS = (['in', 'out', 'neutral'] as const).map((d) => ({
  value: d,
  label: TAGS[d],
  tone: d,
}));

const { lines, unsaved, settle, add, set, setDirection, discard, commit } = useLineSheet({
  sheet: () => props.sheet,
  categoryId: () => props.categoryId,
  fixed: () => props.defaultDirection,
  operations: () => props.operations,
  save: (input, id) => props.save(input, id),
});

const { asking, reply } = useUnsavedGuard(settle, () => unsaved.value.length > 0);

const search = ref('');
const shown = computed(() => {
  const wanted = search.value.trim().toLowerCase();
  return lines.value
    .map((line, i) => ({ line, rank: i + 1 }))
    .filter(({ line }) => !wanted || line.values.label.toLowerCase().includes(wanted));
});

const wrongAmount = (l: Line) =>
  l.values.amount ? !validAmount(l.values.amount) : l.tried && !l.values.amount;

const problem = computed(() => {
  const at = lines.value.findIndex((l) => l.tried && l.dirty && missing(l.values).length);
  if (at >= 0) {
    return `Ligne ${at + 1} non enregistrée. Il manque : ${missing(lines.value[at]!.values).join(', ')}.`;
  }
  return lines.value.some((l) => l.values.amount && !validAmount(l.values.amount))
    ? 'Le montant doit être un nombre entier supérieur à zéro.'
    : '';
});

const text = (event: Event) => (event.target as HTMLInputElement).value;

const table = useTemplateRef('table');
async function focus(key: string | undefined, field = 'label') {
  await nextTick();
  table.value
    ?.querySelector<HTMLInputElement>(`[data-key="${key}"] [data-field=${field}]`)
    ?.focus();
}

function addLine() {
  search.value = '';
  void focus(add());
}

/** Quitter la ligne l'enregistre ; passer d'une case à l'autre, non. */
function leave(event: FocusEvent, key: string) {
  const row = event.currentTarget as HTMLElement;
  if (!row.contains(event.relatedTarget as Node | null)) void commit(key);
}

// Entrée et les flèches passent à la ligne voisine ; Entrée sur la dernière en ouvre une.
function move(event: KeyboardEvent, key: string) {
  if (event.isComposing || !['Enter', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
  event.preventDefault();
  const field = (event.target as HTMLInputElement).dataset.field;
  const at = shown.value.findIndex((s) => s.line.key === key);
  const next = shown.value[at + (event.key === 'ArrowUp' ? -1 : 1)];
  if (next) void focus(next.line.key, field);
  else if (event.key === 'Enter') {
    const line = shown.value[at]!.line;
    if (!missing(line.values).length) addLine();
    else void commit(key);
  }
}

/** Échap : la ligne reprend sa valeur enregistrée ; une ligne neuve disparaît. */
function cancel(line: Line) {
  if (line.dirty && line.state !== 'saving') discard(line.key);
}

const toDelete = ref<Line | null>(null);
function ask(line: Line) {
  if (line.id === undefined) discard(line.key);
  else toDelete.value = line;
}
async function confirmDelete() {
  const line = toDelete.value;
  if (line?.id === undefined) return;
  discard(line.key);
  await props.remove(line.id);
}
</script>

<style scoped>
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
}
.bar h2 {
  flex: 1 1 120px;
}
.bar .q-btn {
  min-height: 44px;
}
.search {
  flex: 0 1 220px;
  min-height: 44px;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  background: var(--bg);
  font: inherit;
}
.lines {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}
th,
td {
  height: 44px;
  padding: 0;
  text-align: left;
  border: 1px solid var(--rule);
}
th,
td:not(:has(input, button, .tag)) {
  padding: 0 12px;
}
th {
  background: var(--paper);
  color: var(--stone);
  font-size: 14px;
  font-weight: 600;
}
tr > :first-child {
  border-left: 0;
}
tr > :last-child {
  border-right: 0;
}
.rank {
  width: 84px;
  color: var(--stone);
}
.sense {
  width: 140px;
}
th.qty,
td.qty {
  width: 104px;
  text-align: right;
}
th.unit {
  width: 120px;
}
/* Ligne à enregistrer : repère corail à gauche. Enregistrée : vert, un instant. */
tr td {
  transition: background-color 0.3s;
}
tr.dirty td {
  background: #fdf5f1;
}
tr.dirty td:first-child {
  box-shadow: inset 4px 0 0 var(--coral);
}
tr.saved td {
  background: #e3f3e9;
}
@media (prefers-reduced-motion: reduce) {
  tr td {
    transition: none;
  }
}
th.num,
td.num {
  width: 24%;
  text-align: right;
}
.del {
  width: 92px;
  padding-right: 8px;
  text-align: right;
  white-space: nowrap;
}
.del > * {
  margin-left: 6px;
  vertical-align: middle;
}
td :deep(input) {
  display: block;
  width: 100%;
  height: 44px;
  padding: 0 12px;
  border: 0;
  background: none;
  font: inherit;
  font-size: 16px;
}
td input.num {
  text-align: right;
}
td :deep(input:focus) {
  background: var(--veil);
  box-shadow: inset 0 -2px 0 var(--ink);
}
td input[aria-invalid='true'] {
  color: #b3261e;
  box-shadow: inset 0 0 0 2px #b3261e;
}
.lines :deep(.tag) {
  display: block;
  width: calc(100% - 16px);
  min-height: 32px;
  margin: 0 8px;
  padding: 4px 6px;
  border: 0;
  border-radius: 8px;
  background: var(--bg);
  color: var(--stone);
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  text-align: center;
  white-space: nowrap;
}
/* Le bouton et la case d'unité sont dans CellPicker, avec le même habillage. */
.lines :deep(button.tag) {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
}
.lines :deep(button.tag:hover) {
  box-shadow: inset 0 0 0 1px currentColor;
}
.lines :deep(.tag.in) {
  background: #e3f3e9;
  color: #17683f;
}
.lines :deep(:is(.tag.out, .tag.missing)) {
  background: #fbe7e5;
  color: #b3261e;
}
.empty {
  padding: 32px 20px;
  margin: 0;
  text-align: center;
  color: var(--stone);
}
.foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 12px 20px 16px;
  font-size: 14px;
  color: var(--stone);
}
.total {
  font-size: 17px;
  color: var(--text);
}
.lines :deep(.tag em) {
  font-style: normal;
}
@media (max-width: 600px) {
  .bar .search,
  .bar .q-btn {
    flex: 1 1 100%;
  }
  th,
  td:not(:has(input, button, .tag)),
  td :deep(input) {
    padding: 0 8px;
  }
  .rank {
    width: 46px;
  }
  .sense {
    width: 48px;
  }
  th.num,
  td.num {
    width: 110px;
  }
  .lines {
    min-width: 560px;
  }
  th.qty {
    width: 84px;
  }
  th.unit {
    width: 84px;
  }
  .del {
    width: 48px;
    padding-right: 6px;
    /* Le tableau défile, l'action reste visible. */
    position: sticky;
    right: 0;
    background: #fff;
  }
  th.del {
    background: var(--paper);
  }
  /* Une seule action à la fois : enregistrer d'abord, supprimer ensuite. */
  tr.dirty .trash,
  tr.saved .trash {
    display: none;
  }
  .lines :deep(.tag) {
    width: 36px;
    margin: 0 6px;
  }
  .lines :deep(.tag :is(em, .q-icon)) {
    display: none;
  }
}
</style>
