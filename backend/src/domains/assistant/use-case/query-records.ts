import { quantities } from '../entities/quantity-entity.js';
import { Injectable } from '@nestjs/common';
import { BusinessError } from '../../../common/errors/business-error.js';
import { ClockService } from '../../../services/clock-service.js';
import { CategoryRepositoryPrisma } from '../../category/category-repository-prisma.js';
import { checkDate } from '../../journal/entities/journal-entity.js';
import {
  checkPeriod,
  groupTotals,
  sumTotals,
  type Totals,
} from '../../report/entities/report-entity.js';
import { ReportRepositoryPrisma } from '../../report/report-repository-prisma.js';
import {
  GROUPS,
  integer,
  oneOf,
  operationFilter,
  type Query,
} from '../entities/tool-query.js';

const MAX_PAGE = 200;

/** Lectures chiffrées de l'assistant : le serveur calcule, Claude explique. */
@Injectable()
export class QueryRecordsUseCase {
  constructor(
    private readonly reports: ReportRepositoryPrisma,
    private readonly categories: CategoryRepositoryPrisma,
    private readonly clock: ClockService,
  ) {}

  private async filtered(query: Query) {
    const filter = operationFilter(query);
    if (filter.categoryId && !(await this.categories.find(filter.categoryId))) {
      throw new BusinessError(
        'invalid',
        'Rubrique inconnue : voir /reference.',
      );
    }
    return this.reports.operations(filter);
  }

  async operations(query: Query) {
    const limit = integer(query, 'limit') ?? 50;
    if (limit < 1 || limit > MAX_PAGE) {
      throw new BusinessError('invalid', `« limit » va de 1 à ${MAX_PAGE}.`);
    }
    const start = integer(query, 'cursor') ?? 0;
    const rows = await this.filtered(query);
    const end = start + limit;
    return {
      items: rows.slice(start, end),
      totals: sumTotals(rows),
      nextCursor: end < rows.length ? String(end) : null,
    };
  }

  async summary(query: Query) {
    const groupBy = oneOf(query, 'groupBy', GROUPS) ?? 'day';
    const rows = await this.filtered(query);
    return { rows: groupTotals(rows, groupBy), totals: sumTotals(rows) };
  }

  async quantities(query: Query) {
    return { rows: quantities(await this.filtered(query)) };
  }

  async compare(query: Query) {
    const groupBy = oneOf(query, 'groupBy', GROUPS) ?? 'category';
    const side = async (prefix: 'a' | 'b') => {
      const period = checkPeriod(query[`${prefix}From`], query[`${prefix}To`]);
      const rows = await this.reports.operations(period);
      return {
        period,
        rows: groupTotals(rows, groupBy),
        totals: sumTotals(rows),
      };
    };
    const a = await side('a');
    const b = await side('b');
    const change = (key: keyof Totals) => ({
      amount: b.totals[key] - a.totals[key],
      percent:
        a.totals[key] === 0
          ? null
          : Math.round(
              ((b.totals[key] - a.totals[key]) / Math.abs(a.totals[key])) *
                1000,
            ) / 10,
    });
    return {
      a,
      b,
      delta: {
        income: change('income'),
        expense: change('expense'),
        neutral: change('neutral'),
        balance: change('balance'),
      },
    };
  }

  async days(query: Query) {
    const status = oneOf(query, 'status', [
      'open',
      'validated',
      'locked',
    ] as const);
    const rows = await this.reports.days(
      checkPeriod(query['from'], query['to']),
      this.clock.today(),
    );
    return status ? rows.filter((d) => d.status === status) : rows;
  }

  async day(date: string) {
    const period = { from: checkDate(date), to: date };
    const [day] = await this.reports.days(period, this.clock.today());
    return {
      date,
      day: day ?? null,
      operations: await this.reports.operations(period),
    };
  }
}
