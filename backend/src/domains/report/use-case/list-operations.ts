import { Injectable } from '@nestjs/common';
import { checkPeriod } from '../entities/report-entity.js';
import { ReportRepositoryPrisma } from '../report-repository-prisma.js';

@Injectable()
export class ListOperationsUseCase {
  constructor(private readonly reports: ReportRepositoryPrisma) {}

  exec(from: unknown, to: unknown) {
    return this.reports.operations(checkPeriod(from, to));
  }
}
