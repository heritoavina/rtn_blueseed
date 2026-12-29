import { Injectable } from '@nestjs/common';
import { ClockService } from '../../../services/clock-service.js';
import { JournalRepositoryPrisma } from '../journal-repository-prisma.js';
import { JournalWrite } from './journal-write.js';

@Injectable()
export class CreateJournalUseCase {
  constructor(
    private readonly journals: JournalRepositoryPrisma,
    private readonly clock: ClockService,
    private readonly write: JournalWrite,
  ) {}

  async exec() {
    const date = this.clock.today();
    if (!(await this.journals.find(date))) {
      // Deux créations simultanées : la seconde trouve la journée déjà là.
      await this.journals.create(date).catch(async (error) => {
        if (!(await this.journals.find(date))) throw error;
      });
    }
    return this.write.done('ok', date);
  }
}
