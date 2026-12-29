export const ROLES = ['developer', 'admin', 'agent'] as const;
export type Role = (typeof ROLES)[number];

export interface User {
  id: number;
  username: string;
  passwordHash: string;
  role: Role;
  isActive: boolean;
  mustChangePassword: boolean;
  failedAttempts: number;
  lockedUntil: number | null;
}

export function toProfile({ username, role, mustChangePassword }: User) {
  return { username, role, mustChangePassword };
}

/** L'admin gère les agents ; le développeur gère les agents et les admins. */
export function canManage(actor: Role, target: Role): boolean {
  if (actor === 'developer') return target !== 'developer';
  return actor === 'admin' && target === 'agent';
}
