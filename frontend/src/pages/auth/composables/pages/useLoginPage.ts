import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useSessionStore } from '@/stores/session';

export function useLoginPage() {
  const store = useSessionStore();
  const router = useRouter();
  const username = ref('');
  const password = ref('');
  const error = ref('');

  async function login() {
    error.value = '';
    try {
      await store.login(username.value.trim(), password.value);
      await router.push('/');
    } catch (e) {
      error.value = (e as Error).message;
    }
  }

  return { username, password, error, login };
}
