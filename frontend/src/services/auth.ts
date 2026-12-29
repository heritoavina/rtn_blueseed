import type { Session } from '../types/auth';
import { api, ApiError } from './api';

export function login(username: string, password: string) {
  return api<Session>('/auth/login', 'POST', { username, password });
}

export async function currentSession(): Promise<Session | null> {
  try {
    return await api<Session>('/auth/me');
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return null;
    throw e;
  }
}

export function logout() {
  return api<void>('/auth/logout', 'POST');
}

export function changePassword(oldPassword: string, newPassword: string) {
  return api<void>('/auth/password', 'POST', { oldPassword, newPassword });
}
