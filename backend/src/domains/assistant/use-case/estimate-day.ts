import { Injectable } from '@nestjs/common';
import { ClockService } from '../../../services/clock-service.js';
import { checkDate } from '../../journal/entities/journal-entity.js';
import { ReportRepositoryPrisma } from '../../report/report-repository-prisma.js';
import { estimateDay } from '../entities/forecast-entity.js';
import { text, type Query } from '../entities/tool-query.js';

@Injectable()
export class EstimateDayUseCase {
  constructor(
    private readonly reports: ReportRepositoryPrisma,
    private readonly clock: ClockService,
  ) {}

  async exec(query: Query) {
    const date = checkDate(String(text(query, 'date')));
    const from = new Date(Date.parse(date) - 399 * 86_400_000)
      .toISOString()
      .slice(0, 10);
    return estimateDay(
      date,
      await this.reports.days({ from, to: date }, this.clock.today()),
    );
  }
}
