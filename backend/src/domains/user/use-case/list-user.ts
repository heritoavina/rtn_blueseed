import { Injectable } from '@nestjs/common';
import { UserRepositoryPrisma } from '../user-repository-prisma.js';

@Injectable()
export class ListUserUseCase {
  constructor(private readonly users: UserRepositoryPrisma) {}

  async exec() {
    const all = await this.users.list();
    return all.map(({ id, username, role, isActive }) => ({
      id,
      username,
      role,
      isActive,
    }));
  }
}
