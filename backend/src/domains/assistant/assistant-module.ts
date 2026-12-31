import { ToolDataInterceptor } from './tool-data-interceptor.js';
import { ConversationRepositoryPrisma } from './conversation-repository-prisma.js';
import { ConverseUseCase } from './use-case/converse.js';
import { Module } from '@nestjs/common';
import { CategoryRepositoryPrisma } from '../category/category-repository-prisma.js';
import { ReportModule } from '../report/report-module.js';
import { UserRepositoryPrisma } from '../user/user-repository-prisma.js';
import { ChatController } from './chat-controller.js';
import { ToolTokenGuard } from './tool-token-guard.js';
import { ToolTokenStore } from './tool-token-store.js';
import { ToolsController } from './tools-controller.js';
import { AskAssistantUseCase } from './use-case/ask-assistant.js';
import { EveningReportUseCase } from './use-case/evening-report.js';
import { EstimateDayUseCase } from './use-case/estimate-day.js';
import { FindAnomaliesUseCase } from './use-case/find-anomalies.js';
import { QueryRecordsUseCase } from './use-case/query-records.js';
import { ReadReferenceUseCase } from './use-case/read-reference.js';

@Module({
  imports: [ReportModule],
  controllers: [ChatController, ToolsController],
  providers: [
    CategoryRepositoryPrisma,
    UserRepositoryPrisma,
    ToolTokenGuard,
    ToolTokenStore,
    ToolDataInterceptor,
    AskAssistantUseCase,
    ConversationRepositoryPrisma,
    ConverseUseCase,
    EveningReportUseCase,
    EstimateDayUseCase,
    FindAnomaliesUseCase,
    QueryRecordsUseCase,
    ReadReferenceUseCase,
  ],
})
export class AssistantModule {}
