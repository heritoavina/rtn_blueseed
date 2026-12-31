import type { Response } from 'express';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import {
  CurrentRequest,
  type AuthenticatedRequest,
} from '../auth/decorators/current-request-decorator.js';
import { ConverseUseCase } from './use-case/converse.js';

// Protégée par la session, comme toute route sans @Public().
@Controller('assistant')
export class ChatController {
  constructor(private readonly conversations: ConverseUseCase) {}

  @Post('chat')
  @HttpCode(200)
  chat(
    @Body() body: unknown,
    @CurrentRequest() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    // Question arrêtée à l'écran : la réponse n'est pas gardée.
    return this.conversations.exec(
      body,
      request.user,
      () => response.destroyed,
    );
  }

  @Get('conversations')
  list(
    @Query('q') q: unknown,
    @CurrentRequest() request: AuthenticatedRequest,
  ) {
    return this.conversations.list(request.user.id, q);
  }

  @Get('conversations/:id')
  read(
    @Param('id') id: string,
    @CurrentRequest() request: AuthenticatedRequest,
  ) {
    return this.conversations.read(request.user.id, id);
  }

  @Patch('conversations/:id')
  @HttpCode(204)
  rename(
    @Param('id') id: string,
    @Body() body: unknown,
    @CurrentRequest() request: AuthenticatedRequest,
  ) {
    return this.conversations.rename(request.user.id, id, body);
  }

  @Delete('conversations/:id')
  @HttpCode(204)
  delete(
    @Param('id') id: string,
    @CurrentRequest() request: AuthenticatedRequest,
  ) {
    return this.conversations.delete(request.user.id, id);
  }
}
