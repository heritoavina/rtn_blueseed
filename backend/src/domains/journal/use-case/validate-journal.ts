import { Injectable } from '@nestjs/common';
import { ClockService } from '../../../services/clock-service.js';
import { JournalRepositoryPrisma } from '../journal-repository-prisma.js';
import { JournalWrite } from './journal-write.js';

@Injectable()
export class ValidateJournalUseCase {
  constructor(
    private readonly journals: JournalRepositoryPrisma,
    private readonly clock: ClockService,
    private readonly write: JournalWrite,
  ) {}

  async exec(date: string, author: number) {
    this.write.requireToday(date);
    const done = await this.journals.validate(date, author, this.clock.now());
    return this.write.done(done ? 'ok' : 'closed', date);
  }
}
