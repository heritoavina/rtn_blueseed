import { api } from './api';

export interface Source {
  tool: string;
  period: string | null;
  count: number;
}

export interface Turn {
  role: 'user' | 'assistant';
  text: string;
  sources?: Source[];
}

export function askAssistant(message: string, history: Turn[]) {
  return api<{ answer: string; sources: Source[] }>('/assistant/chat', 'POST', {
    message,
    history,
  });
}
