import { computed, ref, watch } from 'vue';
import type { Direction, Operation, OperationInput } from '@/types/journal';

/** « 450 000 » est une façon normale d'écrire un montant. */
export const stripSpaces = (v: string) => v.replace(/\s/g, '');

export interface Draft {
  label: string;
  amount: string;
  note: string;
  quantity: string;
  unit: string;
  direction: Direction | null;
}

export interface Line {
  key: string;
  id: number | undefined;
  values: Draft;
  dirty: boolean;
  tried: boolean;
  state: 'saved' | 'saving' | 'idle';
}

export type Field = 'label' | 'amount' | 'quantity' | 'unit';

export const validAmount = (v: string) => /^[1-9]\d*$/.test(stripSpaces(v));

/** Facultative ; « 2,5 » et « 2.5 » sont acceptés. */
export const validQuantity = (v: string) =>
  !v.trim() || (/^\d+([.,]\d{1,3})?$/.test(stripSpaces(v)) && toNumber(v) > 0);
const toNumber = (v: string) => Number(stripSpaces(v).replace(',', '.'));

export const isBlank = ({ label, amount, note, quantity, unit }: Draft) =>
  ![label, amount, note, quantity, unit].some((v) => v.trim());

/** Ce qui empêche d'enregistrer la ligne, dans l'ordre des colonnes. */
export function missing(v: Draft): string[] {
  return [
    !v.label.trim() && 'le libellé',
    !validQuantity(v.quantity) && 'une quantité valide',
    !v.direction && 'le sens',
    !validAmount(v.amount) && 'un montant entier',
  ].filter((m): m is string => !!m);
}

const fromServer = (o: Operation): Draft => ({
  label: o.label,
  amount: o.amount.toLocaleString('fr-FR'),
  note: o.note,
  quantity: o.quantity?.toLocaleString('fr-FR') ?? '',
  unit: o.unit ?? '',
  direction: o.direction,
});

/**
 * Lignes saisies directement dans le tableau. Une ligne n'est envoyée que complète ;
 * seules les lignes en cours de saisie gardent une copie locale, les autres suivent le serveur.
 */
export function useLineSheet(options: {
  sheet: () => string;
  categoryId: () => string;
  /** Étiquette imposée par la rubrique, ou null si elle se choisit. */
  fixed: () => Direction | null;
  operations: () => Operation[];
  save: (input: OperationInput, id?: number) => Promise<boolean>;
}) {
  const edits = ref<Record<number, Draft>>({});
  const added = ref<{ key: string; values: Draft }[]>([]);
  const tried = ref(new Set<string>());
  const sending = ref(new Set<string>());
  const saved = ref(new Set<string>());
  const pending = new Set<Promise<boolean>>();
  let counter = 0;

  // Autre journée ou autre rubrique : rien ne doit suivre.
  watch(options.sheet, () => {
    edits.value = {};
    added.value = [];
    tried.value = new Set();
  });

  const stateOf = (key: string): Line['state'] =>
    sending.value.has(key) ? 'saving' : saved.value.has(key) ? 'saved' : 'idle';

  const lines = computed<Line[]>(() => [
    ...options.operations().map((o) => ({
      key: `${o.id}`,
      id: o.id,
      values: edits.value[o.id] ?? fromServer(o),
      dirty: o.id in edits.value,
      tried: tried.value.has(`${o.id}`),
      state: stateOf(`${o.id}`),
    })),
    ...added.value.map((a) => ({
      ...a,
      id: undefined,
      dirty: true,
      tried: tried.value.has(a.key),
      state: stateOf(a.key),
    })),
  ]);

  const unsaved = computed(() => lines.value.filter((l) => l.dirty && !isBlank(l.values)));

  function add() {
    const key = `n${++counter}`;
    added.value.push({
      key,
      values: {
        label: '',
        amount: '',
        note: '',
        quantity: '',
        unit: '',
        direction: options.fixed(),
      },
    });
    return key;
  }

  function draft(line: Line) {
    if (line.id === undefined) return added.value.find((a) => a.key === line.key)?.values;
    return (edits.value[line.id] ??= { ...line.values });
  }

  function set(line: Line, field: Field, value: string) {
    const values = draft(line);
    if (values) values[field] = value;
  }

  function setDirection(line: Line, value: Direction) {
    const values = draft(line);
    if (values) values.direction = value;
  }

  function discard(key: string) {
    added.value = added.value.filter((a) => a.key !== key);
    delete edits.value[Number(key)];
  }

  /** Coche verte pendant deux secondes. */
  function flash(id: number | undefined) {
    if (id === undefined) return;
    const key = `${id}`;
    saved.value.add(key);
    setTimeout(() => saved.value.delete(key), 2000);
  }

  async function send(line: Line) {
    const { key, id } = line;
    const sent = { ...line.values };
    const known = new Set(options.operations().map((o) => o.id));
    sending.value.add(key);
    const done = await options
      .save(
        {
          categoryId: options.categoryId(),
          label: sent.label.trim(),
          amount: Number(stripSpaces(sent.amount)),
          // Une ancienne ligne d'un autre sens est remise dans la règle quand on la modifie.
          direction: options.fixed() ?? sent.direction!,
          note: sent.note.trim(),
          quantity: sent.quantity.trim() ? toNumber(sent.quantity) : null,
          unit: sent.unit.trim() || null,
        },
        id,
      )
      .finally(() => sending.value.delete(key));
    // Retouchée pendant l'envoi : la nouvelle saisie reste à enregistrer.
    const now = lines.value.find((l) => l.key === key)?.values;
    if (done && now && JSON.stringify(now) === JSON.stringify(sent)) {
      discard(key);
      flash(id ?? options.operations().findLast((o) => !known.has(o.id))?.id);
    }
    return done;
  }

  /** Envoie la ligne si elle est modifiée et complète. */
  async function commit(key: string) {
    const line = lines.value.find((l) => l.key === key);
    if (!line?.dirty || line.state === 'saving') return false;
    // Une ligne ajoutée et laissée vide n'est pas une erreur.
    if (line.id === undefined && isBlank(line.values)) return false;
    tried.value.add(key);
    if (missing(line.values).length) return false;
    const request = send(line);
    pending.add(request);
    void request.finally(() => pending.delete(request));
    return request;
  }

  /** Attend la fin des envois en cours. */
  const settle = () => Promise.allSettled([...pending]);

  return { lines, unsaved, settle, add, set, setDirection, discard, commit };
}
