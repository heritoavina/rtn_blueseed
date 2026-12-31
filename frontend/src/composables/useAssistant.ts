import { ref } from 'vue';
import { askAssistant, readConversation, type Turn } from '@/services/assistant';

export function useAssistant() {
  const turns = ref<Turn[]>([]);
  const draft = ref('');
  const waiting = ref(false);
  const error = ref('');
  const conversationId = ref<number | null>(null);

  let running: AbortController | null = null;
  const stop = () => running?.abort();

  async function send(replace = false) {
    const message = draft.value.trim();
    if (!message || waiting.value) return;
    const replaced = replace ? turns.value.splice(-2) : [];
    turns.value.push({ role: 'user', text: message, at: Date.now() });
    draft.value = '';
    error.value = '';
    waiting.value = true;
    const controller = new AbortController();
    running = controller;
    try {
      const reply = await askAssistant(message, conversationId.value, replace, controller.signal);
      conversationId.value = reply.conversationId ?? conversationId.value;
      turns.value.push({
        role: 'assistant',
        at: Date.now(),
        text: reply.answer,
        sources: reply.sources,
        data: reply.data ?? [],
      });
    } catch (e) {
      // La question revient dans le champ : rien à retaper.
      turns.value.pop();
      turns.value.push(...replaced);
      draft.value = message;
      // Arrêt demandé : ce n'est pas une panne.
      error.value = controller.signal.aborted ? '' : (e as Error).message;
    } finally {
      waiting.value = false;
    }
  }

  function ask(question: string) {
    draft.value = question;
    return send();
  }

  /** Repose la dernière question à la place de sa réponse. */
  function retry() {
    const question = turns.value.at(-2);
    if (!question || waiting.value) return;
    draft.value = question.text;
    return send(true);
  }

  function reset() {
    conversationId.value = null;
    turns.value = [];
    error.value = '';
  }

  async function open(id: number) {
    error.value = '';
    try {
      turns.value = await readConversation(id);
      conversationId.value = id;
    } catch (e) {
      error.value = (e as Error).message;
    }
  }

  return { turns, draft, waiting, error, conversationId, send, ask, retry, reset, open, stop };
}
