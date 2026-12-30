import { Injectable } from '@nestjs/common';
import { ClockService } from '../../../services/clock-service.js';
import { checkPeriod } from '../../report/entities/report-entity.js';
import { ReportRepositoryPrisma } from '../../report/report-repository-prisma.js';
import { findAnomalies } from '../entities/anomaly-entity.js';
import type { Query } from '../entities/tool-query.js';

@Injectable()
export class FindAnomaliesUseCase {
  constructor(
    private readonly reports: ReportRepositoryPrisma,
    private readonly clock: ClockService,
  ) {}

  async exec(query: Query) {
    const period = checkPeriod(query['from'], query['to']);
    const today = this.clock.today();
    const since = new Date(Date.parse(period.to) - 89 * 86_400_000)
      .toISOString()
      .slice(0, 10);
    return findAnomalies({
      period,
      today,
      firstDate: await this.reports.firstDate(),
      days: await this.reports.days(period, today),
      operations: await this.reports.operations(period),
      history: await this.reports.operations({ from: since, to: period.to }),
    });
  }
}
