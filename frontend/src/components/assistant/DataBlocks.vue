<template>
  <div class="cartes">
    <section
      v-for="(block, i) in blocks"
      :key="i"
      class="carte"
      :class="block.kind"
      :aria-label="block.title"
    >
      <h3>
        <q-icon :name="ICONS[block.kind ?? 'totals']" size="18px" color="primary" />
        <span class="col">{{ block.title }}</span>
        <span v-if="badge(block)" class="etat" :class="{ attention: block.status === 'locked' }">
          {{ badge(block) }}
        </span>
      </h3>

      <div v-if="block.totals" class="chiffres">
        <div v-for="f in FIGURES" :key="f.key" class="chiffre" :class="f.key">
          <span class="nom">{{ f.label }}</span>
          <b>{{ formatNumber(block.totals[f.key]) }}</b>
          <span v-if="block.previous" class="nom">
            avant {{ formatNumber(block.previous[f.key]) }}
          </span>
          <em v-if="block.change?.[f.key] != null" :class="tone(f.key, block.change[f.key]!)">
            {{ formatSigned(block.change[f.key]!) }} %
          </em>
        </div>
      </div>
      <p v-if="block.kind === 'day' && block.change" class="note">
        Comparé au même jour de la semaine précédente.
      </p>

      <div v-if="block.kind === 'day' && !block.status" class="vide">
        <q-icon name="event" size="34px" color="primary" />
        <p>Aucune journée enregistrée à cette date.</p>
        <q-btn
          unelevated
          no-caps
          color="primary"
          label="Ouvrir la journée"
          :to="`/journal/${block.date}`"
        />
      </div>

      <template v-if="block.checks">
        <p v-if="!block.checks.length" class="note">
          Aucun doublon, montant inhabituel ni oubli repéré.
        </p>
        <ul v-else class="points">
          <li v-for="(c, j) in block.checks" :key="j" :class="c.level">
            <q-icon :name="c.level === 'bad' ? 'delete' : 'warning_amber'" size="18px" />
            <div class="col">
              <b>{{ c.title }}</b>
              <div>{{ c.detail }}</div>
            </div>
            <router-link :to="c.to">{{ c.level === 'bad' ? 'Voir' : 'Ouvrir' }}</router-link>
          </li>
        </ul>
      </template>

      <div v-for="f in block.forecast" :key="f.label" class="estimation">
        <span class="nom">{{ f.label }}</span>
        <strong>{{ formatNumber(f.value) }}</strong>
        <template v-if="f.min !== null && f.max !== null">
          <div class="piste" aria-hidden="true">
            <i :style="{ left: position(f.value, f.min, f.max) }" />
          </div>
          <div class="bornes">
            <span>de {{ formatNumber(f.min) }}</span>
            <span>à {{ formatNumber(f.max) }}</span>
          </div>
        </template>
      </div>
      <p v-if="block.forecast" class="note">
        Estimation, pas une promesse : {{ block.forecast[0]!.basedOn }} journées prises en compte.
      </p>

      <template v-if="block.quantities">
        <table>
          <thead>
            <tr>
              <th>Article</th>
              <th>Unité</th>
              <th class="droite">Quantité</th>
              <th class="droite">Montant (Ar)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(q, j) in block.quantities" :key="j">
              <td>{{ q.label }}</td>
              <td>{{ q.unit }}</td>
              <td class="droite">{{ q.quantity.toLocaleString('fr-FR') }}</td>
              <td class="droite">{{ formatNumber(q.amount) }}</td>
            </tr>
          </tbody>
        </table>
        <q-btn
          flat
          dense
          no-caps
          size="sm"
          color="primary"
          icon="download"
          label="Exporter (CSV)"
          @click="saveQuantities(block)"
        />
      </template>

      <template v-if="block.kind === 'categories'">
        <div class="barres" aria-hidden="true">
          <div v-for="row in block.rows" :key="row.label" class="ligne-barre montant">
            <span class="ellipsis">{{ row.label }}</span>
            <span class="rail">
              <i
                :class="row.expense ? 'sortie' : 'entree'"
                :style="{ width: share(block, amount(row)) }"
              />
            </span>
            <b class="droite">{{ formatNumber(amount(row)) }}</b>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Rubrique</th>
              <th class="droite">Lignes</th>
              <th class="droite">Montant (Ar)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in block.rows" :key="row.label">
              <td>{{ row.label }}</td>
              <td class="droite">{{ row.count }}</td>
              <td class="droite">{{ formatNumber(amount(row)) }}</td>
            </tr>
          </tbody>
        </table>
        <q-btn
          flat
          dense
          no-caps
          size="sm"
          color="primary"
          icon="download"
          label="Exporter (CSV)"
          @click="saveCategories(block)"
        />
      </template>

      <template v-else-if="block.rows?.length">
        <!-- shortcut: barres en CSS ; une vraie courbe si le besoin de lire une tendance se confirme. -->
        <div v-if="block.rows.length > 1" class="barres" aria-hidden="true">
          <div v-for="row in block.rows" :key="row.label" class="ligne-barre">
            <span class="ellipsis">{{ row.label }}</span>
            <span class="rail">
              <i class="entree" :style="{ width: width(block, row.income) }" />
              <i class="sortie" :style="{ width: width(block, row.expense) }" />
            </span>
          </div>
          <div class="note">Prune : entrées. Corail : dépenses.</div>
        </div>

        <table>
          <thead>
            <tr>
              <th
                v-for="c in COLUMNS"
                :key="c.key"
                :class="{ droite: c.key !== 'label' }"
                :aria-sort="ariaSort(c.key)"
              >
                <button type="button" @click="sortBy(c.key)">{{ c.label }}</button>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in sorted(block)" :key="row.label">
              <td>{{ row.label }}</td>
              <td v-for="f in FIGURES" :key="f.key" class="droite">
                {{ formatNumber(row[f.key]) }}
              </td>
            </tr>
          </tbody>
        </table>
        <q-btn
          flat
          dense
          no-caps
          size="sm"
          color="primary"
          icon="download"
          label="Exporter (CSV)"
          @click="save(block)"
        />
      </template>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { DataBlock } from '@/services/assistant';
import { downloadCsv } from '@/utils/csv';
import { formatNumber, formatSigned } from '@/utils/format';

defineProps<{ blocks: DataBlock[] }>();

const FIGURES = [
  { key: 'income', label: 'Entrées' },
  { key: 'expense', label: 'Dépenses' },
  { key: 'balance', label: 'Solde' },
] as const;
const COLUMNS = [{ key: 'label', label: 'Libellé' }, ...FIGURES] as const;
const ICONS = {
  totals: 'functions',
  day: 'event',
  categories: 'functions',
  compare: 'history',
  checks: 'warning_amber',
  forecast: 'auto_awesome',
  quantities: 'inventory_2',
};
const STATES = { open: 'En cours', validated: 'Validée', locked: 'Non validée' };

type Key = (typeof COLUMNS)[number]['key'];
type Row = NonNullable<DataBlock['rows']>[number];

function badge(block: DataBlock) {
  if (block.checks)
    return block.checks.length ? `${block.checks.length} à voir` : 'Rien à signaler';
  if (block.kind !== 'day') return '';
  return block.status ? STATES[block.status] : 'Pas commencée';
}
/** Une dépense qui monte est une mauvaise nouvelle. */
const tone = (key: string, value: number) =>
  value >= 0 === (key !== 'expense') ? 'bon' : 'mauvais';
const position = (value: number, min: number, max: number) =>
  `${max === min ? 50 : (100 * (value - min)) / (max - min)}%`;

const sort = ref<{ key: Key; up: boolean } | null>(null);
function sortBy(key: Key) {
  sort.value = { key, up: sort.value?.key === key ? !sort.value.up : true };
}
const ariaSort = (key: Key) =>
  sort.value?.key === key ? (sort.value.up ? 'ascending' : 'descending') : undefined;

function sorted(block: DataBlock) {
  const rows = block.rows ?? [];
  const by = sort.value;
  if (!by) return rows;
  const compare = (a: Row, b: Row) =>
    by.key === 'label' ? a.label.localeCompare(b.label, 'fr') : a[by.key] - b[by.key];
  return [...rows].sort((a, b) => (by.up ? compare(a, b) : compare(b, a)));
}

const width = (block: DataBlock, value: number) =>
  `${(100 * value) / Math.max(1, ...(block.rows ?? []).flatMap((r) => [r.income, r.expense]))}%`;

const amount = (row: Row) => row.income + row.expense + (row.neutral ?? 0);
const share = (block: DataBlock, value: number) =>
  `${(100 * value) / Math.max(1, ...(block.rows ?? []).map(amount))}%`;

function saveCategories(block: DataBlock) {
  downloadCsv('rubriques.csv', [
    ['Rubrique', 'Lignes', 'Montant (Ar)'],
    ...block.rows!.map((r) => [r.label, r.count ?? 0, amount(r)]),
  ]);
}
function save(block: DataBlock) {
  downloadCsv('assistant.csv', [
    COLUMNS.map((c) => c.label),
    ...sorted(block).map((r) => [r.label, r.income, r.expense, r.balance]),
  ]);
}
function saveQuantities(block: DataBlock) {
  downloadCsv('quantites.csv', [
    ['Article', 'Unité', 'Quantité', 'Montant (Ar)'],
    ...block.quantities!.map((q) => [q.label, q.unit, q.quantity, q.amount]),
  ]);
}
</script>

<style scoped>
.cartes {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.carte {
  background: var(--card);
  border: 1px solid #d8d4e2;
  border-radius: 14px;
  padding: 12px;
  box-shadow: 0 4px 14px rgb(42 28 48 / 10%);
  overflow-x: auto;
}
.carte.forecast {
  border: 1.5px dashed var(--q-primary);
}
h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 10px;
  font-size: 0.8125rem;
  font-weight: 700;
  line-height: 1.4;
}
.etat {
  border-radius: 99px;
  padding: 2px 10px;
  background: var(--veil);
  color: var(--q-primary);
  font-size: 0.6875rem;
  white-space: nowrap;
}
.etat.attention {
  background: #fdf0d5;
  color: #7a4d00;
}
.chiffres {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.chiffre {
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  padding: 8px;
  background: #f3f2f7;
}
.chiffre.income {
  box-shadow: inset 3px 0 var(--q-primary);
}
.chiffre.expense {
  box-shadow: inset 3px 0 var(--coral);
}
.chiffre.balance {
  background: var(--q-primary);
  color: #fff;
}
.nom,
.note {
  color: var(--stone);
  font-size: 0.6875rem;
}
.balance .nom {
  color: rgb(255 255 255 / 80%);
}
.note {
  margin: 8px 0 0;
}
em {
  font-style: normal;
  font-size: 0.6875rem;
  font-weight: 700;
}
em.bon {
  color: #1f7a4d;
}
em.mauvais {
  color: #a8431f;
}
.balance em {
  color: #fff;
}
.vide {
  text-align: center;
  color: var(--stone);
}
.points {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.points li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border-radius: 10px;
  font-size: 0.75rem;
}
.points li.warn {
  background: #fdf0d5;
  color: #5f3c00;
}
.points li.bad {
  background: #fdeae3;
  color: #7d2e12;
}
.points a {
  color: inherit;
  font-weight: 700;
  text-decoration: underline;
}
.estimation strong {
  display: block;
  font-size: 1.4rem;
}
.piste {
  position: relative;
  height: 10px;
  margin: 8px 0 4px;
  border-radius: 99px;
  background: linear-gradient(90deg, #e6dbe9, var(--q-primary));
}
.piste i {
  position: absolute;
  top: -4px;
  width: 4px;
  height: 18px;
  margin-left: -2px;
  border-radius: 4px;
  background: var(--coral);
}
.bornes {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
}
.barres {
  margin-top: 10px;
  font-size: 0.75rem;
}
.ligne-barre {
  display: grid;
  grid-template-columns: 40% 1fr;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}
.ligne-barre.montant {
  grid-template-columns: 34% 1fr 5.5em;
}
.rail {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.rail i {
  height: 6px;
  border-radius: 99px;
}
.entree {
  background: var(--q-primary);
}
.sortie {
  background: var(--coral);
}
table {
  width: 100%;
  margin-top: 8px;
  border-collapse: collapse;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}
th,
td {
  padding: 5px 4px;
  text-align: left;
  border-bottom: 1px solid #eeecf3;
}
th {
  border-bottom: 2px solid var(--rule);
  color: var(--stone);
}
.droite {
  text-align: right;
}
tbody tr:nth-child(even) {
  background: var(--paper);
}
th button {
  border: 0;
  background: none;
  padding: 0;
  font: inherit;
  font-weight: 700;
  color: inherit;
  cursor: pointer;
}
</style>
