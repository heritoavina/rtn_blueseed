import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { UserRepositoryPrisma } from '../user/user-repository-prisma.js';
import { AuthController } from './auth-controller.js';
import { SessionGuard } from './guards/session-guard.js';
import { SessionRepositoryPrisma } from './session-repository-prisma.js';
import { AuthenticateSessionUseCase } from './use-case/authenticate-session.js';
import { ChangePasswordUseCase } from './use-case/change-password.js';
import { LoginUseCase } from './use-case/login.js';
import { LogoutUseCase } from './use-case/logout.js';

@Module({
  controllers: [AuthController],
  providers: [
    UserRepositoryPrisma,
    SessionRepositoryPrisma,
    AuthenticateSessionUseCase,
    ChangePasswordUseCase,
    LoginUseCase,
    LogoutUseCase,
    { provide: APP_GUARD, useClass: SessionGuard },
  ],
})
export class AuthModule {}
