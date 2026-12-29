import { Injectable } from '@nestjs/common';
import { BusinessError } from '../../../common/errors/business-error.js';
import { ClockService } from '../../../services/clock-service.js';
import { JournalEventsService } from '../../../services/journal-events-service.js';
import { buildJournal } from '../entities/journal-entity.js';
import {
  JournalRepositoryPrisma,
  type WriteResult,
} from '../journal-repository-prisma.js';

const CLOSED = 'Cette journée n’est plus modifiable.';

/** Règles communes aux écritures sur un journal. */
@Injectable()
export class JournalWrite {
  constructor(
    private readonly journals: JournalRepositoryPrisma,
    private readonly clock: ClockService,
    private readonly events: JournalEventsService,
  ) {}

  /** Seule la journée du jour est modifiable. */
  requireToday(date: string) {
    if (date !== this.clock.today())
      throw new BusinessError('conflict', CLOSED);
  }

  async done(result: WriteResult, date: string) {
    if (result === 'closed') throw new BusinessError('conflict', CLOSED);
    if (result === 'missing')
      throw new BusinessError('not-found', 'Cette ligne n’existe pas.');
    this.events.journalChanged(date);
    return buildJournal((await this.journals.find(date))!, this.clock.today());
  }
}
