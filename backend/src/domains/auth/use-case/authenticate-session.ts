import { Injectable } from '@nestjs/common';
import { ClockService } from '../../../services/clock-service.js';
import { TokenService } from '../../../services/token-service.js';
import type { User } from '../../user/entities/user-entity.js';
import { UserRepositoryPrisma } from '../../user/user-repository-prisma.js';
import { SessionRepositoryPrisma } from '../session-repository-prisma.js';

@Injectable()
export class AuthenticateSessionUseCase {
  constructor(
    private readonly users: UserRepositoryPrisma,
    private readonly sessions: SessionRepositoryPrisma,
    private readonly tokens: TokenService,
    private readonly clock: ClockService,
  ) {}

  async exec(token: string): Promise<User | null> {
    const session = await this.sessions.find(this.tokens.fingerprint(token));
    if (!session || session.expiresAt <= this.clock.now()) return null;
    const user = await this.users.findById(session.userId);
    return user?.isActive ? user : null;
  }
}
