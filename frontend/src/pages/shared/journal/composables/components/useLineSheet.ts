import { computed, ref, watch } from 'vue';
import type { Direction, Operation, OperationInput } from '@/types/journal';

/** « 450 000 » est une façon normale d'écrire un montant. */
export const stripSpaces = (v: string) => v.replace(/\s/g, '');

export interface Draft {
  label: string;
  amount: string;
  note: string;
  direction: Direction | null;
}

export interface Line {
  key: string;
  id: number | undefined;
  values: Draft;
  dirty: boolean;
  tried: boolean;
}

export const validAmount = (v: string) => /^[1-9]\d*$/.test(stripSpaces(v));

const NEXT: Record<Direction, Direction> = { in: 'out', out: 'neutral', neutral: 'in' };

const fromServer = (o: Operation): Draft => ({
  label: o.label,
  amount: o.amount.toLocaleString('fr-FR'),
  note: o.note,
  direction: o.direction,
});

/**
 * Lignes saisies directement dans le tableau. Une ligne n'est envoyée que complète ;
 * seules les lignes en cours de saisie gardent une copie locale, les autres suivent le serveur.
 */
export function useLineSheet(options: {
  sheet: () => string;
  categoryId: () => string;
  fallback: () => Direction | null;
  operations: () => Operation[];
  save: (input: OperationInput, id?: number) => Promise<boolean>;
}) {
  const edits = ref<Record<number, Draft>>({});
  const added = ref<{ key: string; values: Draft }[]>([]);
  const tried = ref(new Set<string>());
  const sending = new Set<string>();
  let counter = 0;

  // Autre journée ou autre rubrique : rien ne doit suivre.
  watch(options.sheet, () => {
    edits.value = {};
    added.value = [];
    tried.value = new Set();
  });

  const lines = computed<Line[]>(() => [
    ...options.operations().map((o) => ({
      key: `${o.id}`,
      id: o.id,
      values: edits.value[o.id] ?? fromServer(o),
      dirty: o.id in edits.value,
      tried: tried.value.has(`${o.id}`),
    })),
    ...added.value.map((a) => ({
      ...a,
      id: undefined,
      dirty: true,
      tried: tried.value.has(a.key),
    })),
  ]);

  function add() {
    const key = `n${++counter}`;
    added.value.push({
      key,
      values: { label: '', amount: '', note: '', direction: options.fallback() },
    });
    return key;
  }

  function draft(line: Line) {
    if (line.id === undefined) return added.value.find((a) => a.key === line.key)?.values;
    return (edits.value[line.id] ??= { ...line.values });
  }

  function set(line: Line, field: 'label' | 'amount' | 'note', value: string) {
    const values = draft(line);
    if (values) values[field] = value;
  }

  function cycle(line: Line) {
    const values = draft(line);
    if (values) values.direction = values.direction ? NEXT[values.direction] : 'in';
  }

  function discard(key: string) {
    added.value = added.value.filter((a) => a.key !== key);
    delete edits.value[Number(key)];
  }

  /** Envoie la ligne si elle est modifiée et complète. */
  async function commit(key: string) {
    const line = lines.value.find((l) => l.key === key);
    if (!line?.dirty || sending.has(key)) return false;
    const { label, amount, note, direction } = line.values;
    // Une ligne ajoutée et laissée vide n'est pas une erreur.
    if (line.id === undefined && !label && !amount && !note) return false;
    tried.value = new Set(tried.value).add(key);
    if (!label.trim() || !validAmount(amount) || !direction) return false;
    sending.add(key);
    const sent = { ...line.values };
    const done = await options.save(
      {
        categoryId: options.categoryId(),
        label: label.trim(),
        amount: Number(stripSpaces(amount)),
        direction,
        note: note.trim(),
      },
      line.id,
    );
    sending.delete(key);
    // Retouchée pendant l'envoi : la nouvelle saisie reste à enregistrer.
    const now = lines.value.find((l) => l.key === key)?.values;
    if (done && now && JSON.stringify(now) === JSON.stringify(sent)) discard(key);
    return done;
  }

  return { lines, add, set, cycle, discard, commit };
}
