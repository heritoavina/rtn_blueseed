import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import {
  CurrentRequest,
  type AuthenticatedRequest,
} from '../auth/decorators/current-request-decorator.js';
import { AskAssistantUseCase } from './use-case/ask-assistant.js';

// Protégée par la session, comme toute route sans @Public().
@Controller('assistant')
export class ChatController {
  constructor(private readonly askAssistant: AskAssistantUseCase) {}

  @Post('chat')
  @HttpCode(200)
  chat(@Body() body: unknown, @CurrentRequest() request: AuthenticatedRequest) {
    return this.askAssistant.exec(body, request.user);
  }
}
