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
            <th class="sense">Sens</th>
            <th class="num">Chiffre</th>
            <th class="observation">Observation</th>
            <th v-if="!readOnly" class="del"><span class="tw:sr-only">Supprimer</span></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="{ line, rank } in shown"
            :key="line.key"
            :data-key="line.key"
            :data-id="line.id"
            @focusout="leave($event, line.key)"
          >
            <td class="rank">{{ rank }}</td>
            <template v-if="readOnly">
              <td>{{ line.values.label }}</td>
              <td class="sense">
                <span class="tag" :class="line.values.direction">{{
                  TAGS[line.values.direction!]
                }}</span>
              </td>
              <td class="num">{{ line.values.amount }}</td>
              <td>{{ line.values.note }}</td>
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
              <td class="sense">
                <button
                  type="button"
                  class="tag"
                  :class="line.values.direction ?? { missing: line.tried }"
                  :aria-label="`Sens : ${line.values.direction ? TAGS[line.values.direction] : 'à choisir'}. Changer`"
                  @click="cycle(line)"
                >
                  <template v-if="line.values.direction">
                    {{ SHORT[line.values.direction] }}<em>{{ NAMES[line.values.direction] }}</em>
                  </template>
                  <template v-else>?<em> À choisir</em></template>
                </button>
              </td>
              <td>
                <input
                  data-field="amount"
                  class="num"
                  aria-label="Chiffre"
                  inputmode="numeric"
                  :value="line.values.amount"
                  :aria-invalid="wrongAmount(line)"
                  @input="set(line, 'amount', text($event))"
                  @keydown="move($event, line.key)"
                />
              </td>
              <td>
                <input
                  data-field="note"
                  aria-label="Observation"
                  maxlength="500"
                  :value="line.values.note"
                  @input="set(line, 'note', text($event))"
                  @keydown="move($event, line.key)"
                />
              </td>
              <td class="del">
                <q-btn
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
      <span v-else-if="!readOnly">
        Une ligne s’enregistre quand on la quitte. Touche Entrée : ligne suivante.
      </span>
      <q-space />
      <strong class="total">Total : {{ formatAr(total) }}</strong>
    </div>

    <q-dialog :model-value="!!toDelete" @update:model-value="toDelete = null">
      <q-card>
        <q-card-section>Supprimer la ligne « {{ toDelete?.values.label }} » ?</q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Annuler" no-caps />
          <q-btn v-close-popup color="negative" label="Supprimer" no-caps @click="confirmDelete" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import type { Direction, Operation, OperationInput } from '@/types/journal';
import { formatAr } from '@/utils/format';
import { type Line, useLineSheet, validAmount } from '../composables/components/useLineSheet';

const props = defineProps<{
  sheet: string;
  categoryId: string;
  defaultDirection: Direction | null;
  operations: Operation[];
  total: number;
  readOnly: boolean;
  save: (input: OperationInput, id?: number) => Promise<boolean>;
  remove: (id: number) => Promise<boolean>;
}>();

const TAGS = { in: '+ Entrée', out: '− Sortie', neutral: 'Neutre' };
// Sur téléphone, seul le signe reste visible.
const SHORT = { in: '+', out: '−', neutral: 'N' };
const NAMES = { in: ' Entrée', out: ' Sortie', neutral: 'eutre' };

const { lines, add, set, cycle, discard, commit } = useLineSheet({
  sheet: () => props.sheet,
  categoryId: () => props.categoryId,
  fallback: () => props.defaultDirection,
  operations: () => props.operations,
  save: (input, id) => props.save(input, id),
});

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
  if (lines.value.some((l) => l.values.amount && !validAmount(l.values.amount))) {
    return 'Le chiffre doit être un nombre entier supérieur à zéro.';
  }
  const missing = lines.value.some(
    (l) => l.tried && (!l.values.label.trim() || !l.values.amount || !l.values.direction),
  );
  return missing ? 'Ligne non enregistrée : libellé, sens et chiffre sont obligatoires.' : '';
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
    const complete =
      !!line.values.label.trim() && validAmount(line.values.amount) && !!line.values.direction;
    if (complete) addLine();
    else void commit(key);
  }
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
  min-width: 720px;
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
td:not(:has(input, button)) {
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
  width: 122px;
}
th.observation {
  width: 22%;
}
th.num,
td.num {
  width: 22%;
  text-align: right;
}
.del {
  width: 48px;
  text-align: center;
}
td input {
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
td input:focus {
  background: var(--veil);
  box-shadow: inset 0 -2px 0 var(--ink);
}
td input[aria-invalid='true'] {
  color: #b3261e;
  box-shadow: inset 0 0 0 2px #b3261e;
}
.tag {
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
button.tag {
  cursor: pointer;
}
button.tag:hover {
  box-shadow: inset 0 0 0 1px currentColor;
}
.tag.in {
  background: #e3f3e9;
  color: #17683f;
}
.tag.out,
.tag.missing {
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
.tag em {
  font-style: normal;
}
@media (max-width: 600px) {
  .bar .search,
  .bar .q-btn {
    flex: 1 1 100%;
  }
  .lines {
    min-width: 520px;
  }
  th,
  td:not(:has(input, button)),
  td input {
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
  th.observation {
    width: 130px;
  }
  .del {
    width: 44px;
  }
  .tag {
    width: 36px;
    margin: 0 6px;
  }
  .tag em {
    display: none;
  }
}
</style>
