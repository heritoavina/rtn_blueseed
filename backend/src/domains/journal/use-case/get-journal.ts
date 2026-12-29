import { Injectable } from '@nestjs/common';
import { ClockService } from '../../../services/clock-service.js';
import {
  buildJournal,
  checkDate,
  type Journal,
} from '../entities/journal-entity.js';
import { JournalRepositoryPrisma } from '../journal-repository-prisma.js';

@Injectable()
export class GetJournalUseCase {
  constructor(
    private readonly journals: JournalRepositoryPrisma,
    private readonly clock: ClockService,
  ) {}

  /** Sans date : la journée du jour, selon l'horloge du serveur. */
  async exec(
    date?: string,
  ): Promise<{ today: string; journal: Journal | null }> {
    const today = this.clock.today();
    const record = await this.journals.find(
      date === undefined ? today : checkDate(date),
    );
    return { today, journal: record && buildJournal(record, today) };
  }
}
