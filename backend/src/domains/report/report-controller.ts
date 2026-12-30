import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles-decorator.js';
import { CompareDaysUseCase } from './use-case/compare-days.js';
import { GetDashboardUseCase } from './use-case/get-dashboard.js';
import { GetSummaryUseCase } from './use-case/get-summary.js';
import { ListChangesUseCase } from './use-case/list-changes.js';
import { ListDaysUseCase } from './use-case/list-days.js';
import { ListOperationsUseCase } from './use-case/list-operations.js';

// Lecture seule. Ouverte à tous les rôles connectés, sauf les modifications.
@Controller('reports')
export class ReportController {
  constructor(
    private readonly getDashboard: GetDashboardUseCase,
    private readonly listDays: ListDaysUseCase,
    private readonly compareDays: CompareDaysUseCase,
    private readonly getSummary: GetSummaryUseCase,
    private readonly listOperations: ListOperationsUseCase,
    private readonly listChanges: ListChangesUseCase,
  ) {}

  @Get('dashboard')
  dashboard(@Query('from') from: string, @Query('to') to: string) {
    return this.getDashboard.exec(from, to);
  }

  @Get('days')
  days(@Query('from') from: string, @Query('to') to: string) {
    return this.listDays.exec(from, to);
  }

  @Get('compare')
  compare(@Query('dates') dates: string) {
    return this.compareDays.exec(dates);
  }

  @Get('summary')
  summary(
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('groupBy') groupBy: string,
  ) {
    return this.getSummary.exec(from, to, groupBy);
  }

  @Get('operations')
  operations(@Query('from') from: string, @Query('to') to: string) {
    return this.listOperations.exec(from, to);
  }

  @Roles('admin', 'developer')
  @Get('changes')
  changes(@Query('from') from: string, @Query('to') to: string) {
    return this.listChanges.exec(from, to);
  }
}
