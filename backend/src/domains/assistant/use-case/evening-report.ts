import { Injectable } from '@nestjs/common';
import { ClockService } from '../../../services/clock-service.js';
import { CategoryRepositoryPrisma } from '../../category/category-repository-prisma.js';
import { groupTotals } from '../../report/entities/report-entity.js';
import { ReportRepositoryPrisma } from '../../report/report-repository-prisma.js';
import type { Role } from '../../user/entities/user-entity.js';
import {
  anomalyCheck,
  changeBetween,
  changeCheck,
  checksBlock,
  dayBlock,
  type DataBlock,
} from '../entities/data-block.js';
import { FindAnomaliesUseCase } from './find-anomalies.js';

/** Les cartes du « point du soir », toujours préparées par le serveur, quoi que consulte le modèle. */
@Injectable()
export class EveningReportUseCase {
  constructor(
    private readonly reports: ReportRepositoryPrisma,
    private readonly categories: CategoryRepositoryPrisma,
    private readonly anomalies: FindAnomaliesUseCase,
    private readonly clock: ClockService,
  ) {}

  async exec(date: string, role: Role): Promise<DataBlock[]> {
    const today = this.clock.today();
    const on = async (day: string) =>
      (await this.reports.days({ from: day, to: day }, today))[0] ?? null;
    const day = await on(date);
    // Comparaison au même jour de la semaine précédente (choix validé avec la maquette).
    const before = await on(
      new Date(Date.parse(date) - 7 * 86_400_000).toISOString().slice(0, 10),
    );
    const card = dayBlock(date, day);
    if (day && before) card.change = changeBetween(day, before);

    const period = { from: date, to: date };
    const names = new Map(
      (await this.categories.list()).map((c) => [c.id, c.name]),
    );
    const rows = groupTotals(
      await this.reports.operations(period),
      'category',
    ).map(({ key, ...totals }) => ({
      label: names.get(key) ?? key,
      ...totals,
    }));

    const checks = [
      ...(await this.anomalies.exec(period)).map(anomalyCheck),
      // Comme l'écran « Modifications » : jamais pour l'agent.
      ...(role === 'agent'
        ? []
        : (await this.reports.changes(period)).map(changeCheck)),
    ];

    return [
      card,
      ...(day && rows.length
        ? [{ kind: 'categories' as const, title: 'Par rubrique', rows }]
        : []),
      checksBlock(checks),
    ];
  }
}
