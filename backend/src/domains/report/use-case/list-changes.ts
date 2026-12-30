import { Injectable } from '@nestjs/common';
import { checkPeriod } from '../entities/report-entity.js';
import { ReportRepositoryPrisma } from '../report-repository-prisma.js';

/** Lignes modifiées ou supprimées sur une période. */
@Injectable()
export class ListChangesUseCase {
  constructor(private readonly reports: ReportRepositoryPrisma) {}

  exec(from: unknown, to: unknown) {
    return this.reports.changes(checkPeriod(from, to));
  }
}
