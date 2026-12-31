import { onUnmounted, ref } from 'vue';

interface Recognition {
  lang: string;
  onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void;
  start(): void;
  stop(): void;
}

/** Dictée du navigateur : la voix part chez son fournisseur (Google pour Chrome). */
export function useDictation(write: (text: string) => void) {
  const host = window as unknown as Record<string, (new () => Recognition) | undefined>;
  const Engine = host['SpeechRecognition'] ?? host['webkitSpeechRecognition'];
  const listening = ref(false);
  let current: Recognition | null = null;

  function toggle() {
    if (listening.value) return current?.stop();
    if (!Engine) return;
    current = new Engine();
    current.lang = 'fr-FR';
    current.onresult = (event) =>
      write(Array.from(event.results, (r) => r[0]!.transcript).join(' '));
    current.onend = () => (listening.value = false);
    listening.value = true;
    current.start();
  }
  onUnmounted(() => current?.stop());

  return { supported: !!Engine, listening, toggle };
}
