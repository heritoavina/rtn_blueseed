import type { Role } from '@/types/auth';
import type { UserRow } from '@/types/user';
import { api } from './api';

export function listUsers() {
  return api<UserRow[]>('/users');
}

export function createUser(username: string, role: Role) {
  return api<{ username: string; temporaryPassword: string }>('/users', 'POST', {
    username,
    role,
  });
}

export function setUserStatus(id: number, isActive: boolean) {
  return api<void>(`/users/${id}`, 'PATCH', { isActive });
}

export function resetUserPassword(id: number) {
  return api<{ username: string; temporaryPassword: string }>(
    `/users/${id}/password-reset`,
    'POST',
  );
}
