import { Injectable } from '@nestjs/common';
import { TokenService } from '../../../services/token-service.js';
import { SessionRepositoryPrisma } from '../session-repository-prisma.js';

@Injectable()
export class LogoutUseCase {
  constructor(
    private readonly sessions: SessionRepositoryPrisma,
    private readonly tokens: TokenService,
  ) {}

  async exec(token: string) {
    await this.sessions.delete(this.tokens.fingerprint(token));
  }
}
