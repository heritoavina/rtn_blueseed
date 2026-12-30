import { Injectable } from '@nestjs/common';
import { ClockService } from '../../../services/clock-service.js';
import { UserRepositoryPrisma } from '../user-repository-prisma.js';

@Injectable()
export class ListUserUseCase {
  constructor(
    private readonly users: UserRepositoryPrisma,
    private readonly clock: ClockService,
  ) {}

  async exec() {
    const all = await this.users.list();
    return all.map((u) => ({
      id: u.id,
      username: u.username,
      role: u.role,
      isActive: u.isActive,
      mustChangePassword: u.mustChangePassword,
      isLocked: u.lockedUntil !== null && u.lockedUntil > this.clock.now(),
    }));
  }
}
