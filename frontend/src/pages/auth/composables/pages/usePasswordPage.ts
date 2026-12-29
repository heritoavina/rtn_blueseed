import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useSessionStore } from '@/stores/session';

export function usePasswordPage() {
  const store = useSessionStore();
  const router = useRouter();
  const oldPassword = ref('');
  const newPassword = ref('');
  const confirmation = ref('');
  const error = ref('');

  async function change() {
    error.value = '';
    if (newPassword.value !== confirmation.value) {
      error.value = 'Les deux nouveaux mots de passe sont différents.';
      return;
    }
    try {
      await store.changePassword(oldPassword.value, newPassword.value);
      await router.push('/');
    } catch (e) {
      error.value = (e as Error).message;
    }
  }

  return { oldPassword, newPassword, confirmation, error, change };
}
