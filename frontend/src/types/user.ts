import type { Role } from './auth';

export interface UserRow {
  id: number;
  username: string;
  role: Role;
  isActive: boolean;
}
