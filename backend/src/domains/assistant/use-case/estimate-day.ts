import { BusinessError } from '../../../common/errors/business-error.js';
import { checkPeriod } from '../../report/entities/report-entity.js';
import { Injectable } from '@nestjs/common';
import { ClockService } from '../../../services/clock-service.js';
import { checkDate } from '../../journal/entities/journal-entity.js';
import { ReportRepositoryPrisma } from '../../report/report-repository-prisma.js';
import { estimateDay, estimatePeriod } from '../entities/forecast-entity.js';
import { text, type Query } from '../entities/tool-query.js';

const MAX_DAYS = 31;

const shift = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);

@Injectable()
export class EstimateDayUseCase {
  constructor(
    private readonly reports: ReportRepositoryPrisma,
    private readonly clock: ClockService,
  ) {}

  async exec(query: Query) {
    const today = this.clock.today();
    if (
      text(query, 'date') === undefined &&
      text(query, 'from') !== undefined
    ) {
      const { from, to } = checkPeriod(query['from'], query['to']);
      const length = (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
      if (length > MAX_DAYS) {
        throw new BusinessError(
          'invalid',
          `Estimation sur ${MAX_DAYS} jours au plus.`,
        );
      }
      const dates = Array.from({ length }, (_, i) => shift(from, i));
      return estimatePeriod(dates, today, await this.history(to, today));
    }
    const date = checkDate(String(text(query, 'date')));
    return estimateDay(date, await this.history(date, today));
  }

  private history(to: string, today: string) {
    return this.reports.days({ from: shift(to, -399), to }, today);
  }
}
