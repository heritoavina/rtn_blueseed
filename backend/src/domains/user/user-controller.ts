import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  CurrentRequest,
  type AuthenticatedRequest,
} from '../auth/decorators/current-request-decorator.js';
import { Roles } from '../auth/decorators/roles-decorator.js';
import { CreateUserUseCase } from './use-case/create-user.js';
import { ListUserUseCase } from './use-case/list-user.js';
import { ResetUserPasswordUseCase } from './use-case/reset-user-password.js';
import { SetUserStatusUseCase } from './use-case/set-user-status.js';

@Roles('admin', 'developer')
@Controller('users')
export class UserController {
  constructor(
    private readonly listUser: ListUserUseCase,
    private readonly createUser: CreateUserUseCase,
    private readonly setUserStatus: SetUserStatusUseCase,
    private readonly resetUserPassword: ResetUserPasswordUseCase,
  ) {}

  @Get()
  list() {
    return this.listUser.exec();
  }

  @Post()
  create(
    @CurrentRequest() request: AuthenticatedRequest,
    @Body() body: { username?: unknown; role?: unknown } = {},
  ) {
    return this.createUser.exec(request.user.role, body.username, body.role);
  }

  @Patch(':id')
  @HttpCode(204)
  async setStatus(
    @CurrentRequest() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { isActive?: unknown } = {},
  ) {
    await this.setUserStatus.exec(request.user.role, id, body.isActive);
  }

  @Post(':id/password-reset')
  resetPassword(
    @CurrentRequest() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.resetUserPassword.exec(request.user.role, id);
  }
}
