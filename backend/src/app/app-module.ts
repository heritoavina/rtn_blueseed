import { Module } from '@nestjs/common';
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
  ],
})
export class AppModule {}
