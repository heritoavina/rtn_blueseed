import { ref } from 'vue';
import { askAssistant, type Turn } from '@/services/assistant';

export function useAssistant() {
  const turns = ref<Turn[]>([]);
  const draft = ref('');
  const waiting = ref(false);
  const error = ref('');

  async function send() {
    const message = draft.value.trim();
    if (!message || waiting.value) return;
    const history = turns.value.slice(-20).map(({ role, text }) => ({ role, text }));
    turns.value.push({ role: 'user', text: message });
    draft.value = '';
    error.value = '';
    waiting.value = true;
    try {
      const { answer, sources } = await askAssistant(message, history);
      turns.value.push({ role: 'assistant', text: answer, sources });
    } catch (e) {
      // La question revient dans le champ : rien à retaper.
      turns.value.pop();
      draft.value = message;
      error.value = (e as Error).message;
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
    turns.value.splice(-2);
    return ask(question.text);
  }

  return { turns, draft, waiting, error, send, ask, retry };
}
