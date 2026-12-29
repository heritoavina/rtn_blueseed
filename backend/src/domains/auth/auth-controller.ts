import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { toProfile } from '../user/entities/user-entity.js';
import { AllowTemporaryPassword } from './decorators/allow-temporary-password-decorator.js';
import {
  CurrentRequest,
  type AuthenticatedRequest,
} from './decorators/current-request-decorator.js';
import { Public } from './decorators/public-decorator.js';
import { SESSION_COOKIE } from './guards/session-guard.js';
import { ChangePasswordUseCase } from './use-case/change-password.js';
import { LoginUseCase, SESSION_MS } from './use-case/login.js';
import { LogoutUseCase } from './use-case/logout.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'strict',
  // Chrome accepte ce cookie sur http://localhost ; ailleurs en HTTP, COOKIE_SECURE=false.
  secure: process.env['COOKIE_SECURE'] !== 'false',
  path: '/api',
} as const;

@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly changePassword: ChangePasswordUseCase,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(
    @Body() body: { username?: unknown; password?: unknown } = {},
    @Res({ passthrough: true }) response: Response,
  ) {
    const { token, profile } = await this.loginUseCase.exec(
      body.username,
      body.password,
    );
    response.cookie(SESSION_COOKIE, token, {
      ...COOKIE_OPTIONS,
      maxAge: SESSION_MS,
    });
    return profile;
  }

  @AllowTemporaryPassword()
  @Get('me')
  me(@CurrentRequest() request: AuthenticatedRequest) {
    return toProfile(request.user);
  }

  @AllowTemporaryPassword()
  @Post('logout')
  @HttpCode(204)
  async logout(
    @CurrentRequest() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.logoutUseCase.exec(request.token);
    response.clearCookie(SESSION_COOKIE, COOKIE_OPTIONS);
  }

  @AllowTemporaryPassword()
  @Post('password')
  @HttpCode(204)
  async password(
    @CurrentRequest() request: AuthenticatedRequest,
    @Body() body: { oldPassword?: unknown; newPassword?: unknown } = {},
  ) {
    await this.changePassword.exec(
      request.user,
      request.token,
      body.oldPassword,
      body.newPassword,
    );
  }
}
