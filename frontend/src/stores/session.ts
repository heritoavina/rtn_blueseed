import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as auth from '@/services/auth';
import type { Session } from '@/types/auth';

export const useSessionStore = defineStore('session', () => {
  const session = ref<Session | null>(null);
  let loaded = false;

  /** Retrouve la session du serveur après un rechargement de page. */
  async function load() {
    if (loaded) return;
    session.value = await auth.currentSession();
    loaded = true;
  }

  async function login(username: string, password: string) {
    session.value = await auth.login(username, password);
    loaded = true;
  }

  async function logout() {
    await auth.logout();
    session.value = null;
  }

  async function changePassword(oldPassword: string, newPassword: string) {
    await auth.changePassword(oldPassword, newPassword);
    if (session.value) session.value.mustChangePassword = false;
  }

  return { session, load, login, logout, changePassword };
});
