import { Injectable } from '@nestjs/common';
import { ClockService } from '../../../services/clock-service.js';
import { checkPeriod } from '../entities/report-entity.js';
import { ReportRepositoryPrisma } from '../report-repository-prisma.js';

@Injectable()
export class ListDaysUseCase {
  constructor(
    private readonly reports: ReportRepositoryPrisma,
    private readonly clock: ClockService,
  ) {}

  exec(from: unknown, to: unknown) {
    return this.reports.days(checkPeriod(from, to), this.clock.today());
  }
}
