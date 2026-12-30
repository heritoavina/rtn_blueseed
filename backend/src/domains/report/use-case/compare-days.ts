import { Injectable } from '@nestjs/common';
import {
  categoryTotals,
  checkCompareDates,
  sumTotals,
} from '../entities/report-entity.js';
import { ReportRepositoryPrisma } from '../report-repository-prisma.js';

@Injectable()
export class CompareDaysUseCase {
  constructor(private readonly reports: ReportRepositoryPrisma) {}

  /** Dans l'ordre demandé ; une date sans journée donne des zéros. */
  async exec(raw: unknown) {
    const days = await Promise.all(
      checkCompareDates(raw).map(async (date) => {
        const rows = await this.reports.operations({ from: date, to: date });
        return {
          date,
          totals: sumTotals(rows),
          categoryTotals: categoryTotals(rows),
        };
      }),
    );
    return { days };
  }
}
