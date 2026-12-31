import { Module } from '@nestjs/common';
import { ClockService } from '../../services/clock-service.js';
import { ReportController } from './report-controller.js';
import { ReportRepositoryPrisma } from './report-repository-prisma.js';
import { CompareDaysUseCase } from './use-case/compare-days.js';
import { GetDashboardUseCase } from './use-case/get-dashboard.js';
import { GetSummaryUseCase } from './use-case/get-summary.js';
import { ListChangesUseCase } from './use-case/list-changes.js';
import { ListDaysUseCase } from './use-case/list-days.js';
import { ListOperationsUseCase } from './use-case/list-operations.js';

@Module({
  controllers: [ReportController],
  providers: [
    ClockService,
    ReportRepositoryPrisma,
    CompareDaysUseCase,
    GetDashboardUseCase,
    GetSummaryUseCase,
    ListChangesUseCase,
    ListDaysUseCase,
    ListOperationsUseCase,
  ],
  exports: [ReportRepositoryPrisma, ListChangesUseCase],
})
export class ReportModule {}
