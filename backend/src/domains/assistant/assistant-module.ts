import { Module } from '@nestjs/common';
import { CategoryRepositoryPrisma } from '../category/category-repository-prisma.js';
import { ReportModule } from '../report/report-module.js';
import { UserRepositoryPrisma } from '../user/user-repository-prisma.js';
import { ToolTokenGuard } from './tool-token-guard.js';
import { ToolTokenStore } from './tool-token-store.js';
import { ToolsController } from './tools-controller.js';
import { FindAnomaliesUseCase } from './use-case/find-anomalies.js';
import { QueryRecordsUseCase } from './use-case/query-records.js';
import { ReadReferenceUseCase } from './use-case/read-reference.js';

@Module({
  imports: [ReportModule],
  controllers: [ToolsController],
  providers: [
    CategoryRepositoryPrisma,
    UserRepositoryPrisma,
    ToolTokenGuard,
    ToolTokenStore,
    FindAnomaliesUseCase,
    QueryRecordsUseCase,
    ReadReferenceUseCase,
  ],
})
export class AssistantModule {}
