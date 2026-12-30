import { Module } from '@nestjs/common';
import { SessionRepositoryPrisma } from '../auth/session-repository-prisma.js';
import { CreateUserUseCase } from './use-case/create-user.js';
import { ListUserUseCase } from './use-case/list-user.js';
import { ResetUserPasswordUseCase } from './use-case/reset-user-password.js';
import { SetUserStatusUseCase } from './use-case/set-user-status.js';
import { UserController } from './user-controller.js';
import { UserRepositoryPrisma } from './user-repository-prisma.js';

@Module({
  controllers: [UserController],
  providers: [
    UserRepositoryPrisma,
    SessionRepositoryPrisma,
    CreateUserUseCase,
    ListUserUseCase,
    SetUserStatusUseCase,
    ResetUserPasswordUseCase,
  ],
})
export class UserModule {}
