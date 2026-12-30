import { computed, onMounted, ref } from 'vue';
import { createUser, listUsers, resetUserPassword, setUserStatus } from '@/services/user';
import { useSessionStore } from '@/stores/session';
import type { Role } from '@/types/auth';
import type { UserRow } from '@/types/user';

export function useUsersPage() {
  const store = useSessionStore();
  const users = ref<UserRow[] | null>(null);
  const error = ref('');
  /** Mot de passe provisoire à montrer une fois : compte créé, ou mot de passe redonné. */
  const issued = ref<{ username: string; temporaryPassword: string; isNew: boolean } | null>(null);

  // Confort d'affichage : le serveur refait ces vérifications.
  const roles = computed<Role[]>(() =>
    store.session?.role === 'developer' ? ['agent', 'admin'] : ['agent'],
  );
  const canManage = (user: UserRow) => roles.value.includes(user.role);

  async function load() {
    try {
      users.value = await listUsers();
    } catch (e) {
      error.value = (e as Error).message;
    }
  }

  async function run(action: () => Promise<unknown>) {
    error.value = '';
    try {
      await action();
      await load();
      return true;
    } catch (e) {
      error.value = (e as Error).message;
      return false;
    }
  }

  onMounted(load);

  return {
    users,
    error,
    issued,
    me: store.session?.username,
    roles,
    canManage,
    create: (username: string, role: Role) =>
      run(
        async () => (issued.value = { ...(await createUser(username.trim(), role)), isNew: true }),
      ),
    resetPassword: (user: UserRow) =>
      run(async () => (issued.value = { ...(await resetUserPassword(user.id)), isNew: false })),
    toggle: (user: UserRow) => run(() => setUserStatus(user.id, !user.isActive)),
  };
}
