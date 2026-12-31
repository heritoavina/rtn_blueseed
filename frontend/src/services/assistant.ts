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

/** Chiffres calculés par le serveur, affichés tels quels. */
export interface DataBlock {
  title: string;
  totals: Figures;
  rows: (Figures & { label: string })[];
}

export interface Turn {
  data?: DataBlock[];
  role: 'user' | 'assistant';
  text: string;
  sources?: Source[];
}

export interface Conversation {
  id: number;
  title: string;
  updatedAt: number;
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
