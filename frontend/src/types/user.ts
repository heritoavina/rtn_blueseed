import type { Role } from './auth';

export interface UserRow {
  id: number;
  username: string;
  role: Role;
  isActive: boolean;
  mustChangePassword: boolean;
  /** Trop d'essais de mot de passe : bloqué 15 minutes. */
  isLocked: boolean;
}
