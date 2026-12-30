import { Controller, Get, Query } from '@nestjs/common';
import { CompareDaysUseCase } from './use-case/compare-days.js';
import { GetDashboardUseCase } from './use-case/get-dashboard.js';
import { GetSummaryUseCase } from './use-case/get-summary.js';
import { ListDaysUseCase } from './use-case/list-days.js';
import { ListOperationsUseCase } from './use-case/list-operations.js';

// Lecture seule, ouverte à tous les rôles connectés (garde de session globale).
@Controller('reports')
export class ReportController {
  constructor(
    private readonly getDashboard: GetDashboardUseCase,
    private readonly listDays: ListDaysUseCase,
    private readonly compareDays: CompareDaysUseCase,
    private readonly getSummary: GetSummaryUseCase,
    private readonly listOperations: ListOperationsUseCase,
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
}
