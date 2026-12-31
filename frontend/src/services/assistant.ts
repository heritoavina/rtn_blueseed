import { api } from './api';

export interface Source {
  tool: string;
  period: string | null;
  count: number;
}

export interface Figures {
  income: number;
  expense: number;
  balance: number;
}

export interface Check {
  level: 'warn' | 'bad';
  title: string;
  detail: string;
  to: string;
}

/** Chiffres calculés par le serveur, affichés tels quels. */
export interface DataBlock {
  title: string;
  kind?: 'day' | 'categories' | 'compare' | 'checks' | 'forecast' | 'quantities';
  totals?: Figures;
  rows?: (Figures & { label: string; neutral?: number; count?: number })[];
  date?: string;
  status?: 'open' | 'validated' | 'locked' | null;
  change?: Partial<Record<keyof Figures, number | null>>;
  previous?: Figures;
  checks?: Check[];
  forecast?: {
    label: string;
    value: number;
    min: number | null;
    max: number | null;
    basedOn: number;
  }[];
  quantities?: { label: string; unit: string; quantity: number; amount: number }[];
}

export interface Turn {
  data?: DataBlock[];
  role: 'user' | 'assistant';
  text: string;
  sources?: Source[];
  /** Heure du message, connue pour la session en cours seulement. */
  at?: number;
}

export interface Conversation {
  id: number;
  title: string;
  updatedAt: number;
  preview?: string;
}

export function askAssistant(
  message: string,
  conversationId: number | null,
  replace: boolean,
  signal?: AbortSignal,
) {
  return api<{ answer: string; sources: Source[]; data?: DataBlock[]; conversationId?: number }>(
    '/assistant/chat',
    'POST',
    { message, conversationId, replace },
    signal,
  );
}

const BASE = '/assistant/conversations';

export const listConversations = (search: string) =>
  api<Conversation[]>(`${BASE}?q=${encodeURIComponent(search)}`);
export const readConversation = (id: number) => api<Turn[]>(`${BASE}/${id}`);
export const renameConversation = (id: number, title: string) =>
  api<void>(`${BASE}/${id}`, 'PATCH', { title });
export const deleteConversation = (id: number) => api<void>(`${BASE}/${id}`, 'DELETE');
