import { Injectable } from '@nestjs/common';
import { ClockService } from '../../../services/clock-service.js';
import {
  checkPeriod,
  previousPeriod,
  sumTotals,
  type OperationRow,
} from '../entities/report-entity.js';
import { ReportRepositoryPrisma } from '../report-repository-prisma.js';

const LAST = 6;
const ventes = (rows: OperationRow[]) =>
  rows
    .filter((r) => r.categoryId === 'vente-tsena')
    .reduce((total, r) => total + r.amount, 0);

@Injectable()
export class GetDashboardUseCase {
  constructor(
    private readonly reports: ReportRepositoryPrisma,
    private readonly clock: ClockService,
  ) {}

  async exec(from: unknown, to: unknown) {
    const period = checkPeriod(from, to);
    const rows = await this.reports.operations(period);
    const previous = await this.reports.operations(previousPeriod(period));
    const last = (direction: 'in' | 'out') =>
      rows
        .filter((r) => r.direction === direction)
        .slice(-LAST)
        .reverse();
    return {
      totals: sumTotals(rows),
      previousTotals: sumTotals(previous),
      venteTsena: { total: ventes(rows), previous: ventes(previous) },
      series: await this.reports.days(period, this.clock.today()),
      lastIncome: last('in'),
      lastExpense: last('out'),
    };
  }
}
