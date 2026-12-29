import { Module } from '@nestjs/common';
import { AssistantModule } from '../domains/assistant/assistant-module.js';
import { ReportModule } from '../domains/report/report-module.js';
import { AuthModule } from '../domains/auth/auth-module.js';
import { CategoryModule } from '../domains/category/category-module.js';
import { JournalModule } from '../domains/journal/journal-module.js';
import { ServicesModule } from '../services/services-module.js';
import { UserModule } from '../domains/user/user-module.js';

@Module({
  imports: [
    ServicesModule,
    AuthModule,
    UserModule,
    CategoryModule,
    JournalModule,
    ReportModule,
    AssistantModule,
  ],
})
export class AppModule {}
