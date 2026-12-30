import { Injectable } from '@nestjs/common';
import { BusinessError } from '../../../common/errors/business-error.js';
import {
  checkPeriod,
  groupTotals,
  sumTotals,
} from '../entities/report-entity.js';
import { ReportRepositoryPrisma } from '../report-repository-prisma.js';

@Injectable()
export class GetSummaryUseCase {
  constructor(private readonly reports: ReportRepositoryPrisma) {}

  async exec(from: unknown, to: unknown, by: unknown) {
    if (by !== 'category' && by !== 'month') {
      throw new BusinessError('invalid', 'Regroupement inconnu.');
    }
    const rows = await this.reports.operations(checkPeriod(from, to));
    return { rows: groupTotals(rows, by), totals: sumTotals(rows) };
  }
}
