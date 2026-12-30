import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import {
  CurrentRequest,
  type AuthenticatedRequest,
} from '../auth/decorators/current-request-decorator.js';
import { Roles } from '../auth/decorators/roles-decorator.js';
import { CreateJournalUseCase } from './use-case/create-journal.js';
import { DeleteOperationUseCase } from './use-case/delete-operation.js';
import { GetJournalUseCase } from './use-case/get-journal.js';
import { SaveOperationUseCase } from './use-case/save-operation.js';
import { ValidateJournalUseCase } from './use-case/validate-journal.js';

@Controller('journals')
export class JournalController {
  constructor(
    private readonly getJournal: GetJournalUseCase,
    private readonly createJournal: CreateJournalUseCase,
    private readonly saveOperation: SaveOperationUseCase,
    private readonly deleteOperation: DeleteOperationUseCase,
    private readonly validateJournal: ValidateJournalUseCase,
  ) {}

  @Get('today')
  today() {
    return this.getJournal.exec();
  }

  @Get(':date')
  byDate(@Param('date') date: string) {
    return this.getJournal.exec(date);
  }

  @Roles('admin', 'agent')
  @Post()
  create() {
    return this.createJournal.exec();
  }

  @Roles('admin', 'agent')
  @Post(':date/operations')
  addOperation(
    @Param('date') date: string,
    @Body() body: unknown,
    @CurrentRequest() request: AuthenticatedRequest,
  ) {
    return this.saveOperation.exec(date, body, request.user.id);
  }

  @Roles('admin', 'agent')
  @Put(':date/operations/:id')
  updateOperation(
    @Param('date') date: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
    @CurrentRequest() request: AuthenticatedRequest,
  ) {
    return this.saveOperation.exec(date, body, request.user.id, id);
  }

  @Roles('admin', 'agent')
  @Delete(':date/operations/:id')
  removeOperation(
    @Param('date') date: string,
    @Param('id', ParseIntPipe) id: number,
    @CurrentRequest() request: AuthenticatedRequest,
  ) {
    return this.deleteOperation.exec(date, id, request.user.id);
  }

  @Roles('admin', 'agent')
  @Post(':date/validation')
  validate(
    @Param('date') date: string,
    @CurrentRequest() request: AuthenticatedRequest,
  ) {
    return this.validateJournal.exec(date, request.user.id);
  }
}
