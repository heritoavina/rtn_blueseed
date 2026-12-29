export type Role = 'developer' | 'admin' | 'agent';

export interface Session {
  username: string;
  role: Role;
  mustChangePassword: boolean;
}
