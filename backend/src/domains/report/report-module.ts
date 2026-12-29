import { Module } from '@nestjs/common';
import { ReportRepositoryPrisma } from './report-repository-prisma.js';

@Module({
  providers: [ReportRepositoryPrisma],
  exports: [ReportRepositoryPrisma],
})
export class ReportModule {}
