import { Injectable } from '@nestjs/common';
import { ClockService } from '../../../services/clock-service.js';
import { JournalRepositoryPrisma } from '../journal-repository-prisma.js';
import { JournalWrite } from './journal-write.js';

@Injectable()
export class DeleteOperationUseCase {
  constructor(
    private readonly journals: JournalRepositoryPrisma,
    private readonly write: JournalWrite,
    private readonly clock: ClockService,
  ) {}

  async exec(date: string, id: number, author: number) {
    this.write.requireToday(date);
    const by = { id: author, at: this.clock.now() };
    return this.write.done(
      await this.journals.deleteOperation(date, id, by),
      date,
    );
  }
}
