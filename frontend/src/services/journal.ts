import type { Journal, OperationInput } from '../types/journal';
import { api } from './api';

export interface JournalResponse {
  today: string;
  journal: Journal | null;
}

export function getJournal(date?: string) {
  return date
    ? api<JournalResponse>(`/journals/${encodeURIComponent(date)}`)
    : api<JournalResponse>('/journals/today');
}

export function createJournal() {
  return api<Journal>('/journals', 'POST');
}

export function saveOperation(date: string, input: OperationInput, id?: number) {
  return id === undefined
    ? api<Journal>(`/journals/${date}/operations`, 'POST', input)
    : api<Journal>(`/journals/${date}/operations/${id}`, 'PUT', input);
}

export function deleteOperation(date: string, id: number) {
  return api<Journal>(`/journals/${date}/operations/${id}`, 'DELETE');
}

export function validateJournal(date: string) {
  return api<Journal>(`/journals/${date}/validation`, 'POST');
}

/** Temps réel : appelle `onChange` à chaque journal modifié. Renvoie la fermeture. */
export function watchJournals(onChange: (date: string) => void): () => void {
  let source: EventSource;
  let retry: ReturnType<typeof setTimeout> | undefined;
  const open = () => {
    source = new EventSource('/api/events');
    source.addEventListener('journal', (e) => {
      onChange((JSON.parse(e.data as string) as { date: string }).date);
    });
    // À chaque ouverture, reprise comprise : des changements ont pu être manqués avant.
    source.onopen = () => onChange('');
    // Sur une réponse d'erreur du serveur, le navigateur abandonne : on réessaie nous-mêmes.
    source.onerror = () => {
      if (source.readyState === EventSource.CLOSED) retry = setTimeout(open, 5000);
    };
  };
  open();
  return () => {
    clearTimeout(retry);
    source.close();
  };
}
