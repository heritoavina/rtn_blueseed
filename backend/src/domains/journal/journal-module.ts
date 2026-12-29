import { Module } from '@nestjs/common';
import { CategoryRepositoryPrisma } from '../category/category-repository-prisma.js';
import { JournalController } from './journal-controller.js';
import { JournalEventsController } from './journal-events-controller.js';
import { JournalRepositoryPrisma } from './journal-repository-prisma.js';
import { CreateJournalUseCase } from './use-case/create-journal.js';
import { DeleteOperationUseCase } from './use-case/delete-operation.js';
import { GetJournalUseCase } from './use-case/get-journal.js';
import { JournalWrite } from './use-case/journal-write.js';
import { SaveOperationUseCase } from './use-case/save-operation.js';
import { ValidateJournalUseCase } from './use-case/validate-journal.js';

@Module({
  controllers: [JournalController, JournalEventsController],
  providers: [
    CategoryRepositoryPrisma,
    JournalRepositoryPrisma,
    JournalWrite,
    CreateJournalUseCase,
    DeleteOperationUseCase,
    GetJournalUseCase,
    SaveOperationUseCase,
    ValidateJournalUseCase,
  ],
})
export class JournalModule {}
