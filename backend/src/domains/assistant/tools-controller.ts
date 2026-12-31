import { BusinessError } from '../../common/errors/business-error.js';
import { ListChangesUseCase } from '../report/use-case/list-changes.js';
import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ToolDataInterceptor } from './tool-data-interceptor.js';
import {
  CurrentRequest,
  type AuthenticatedRequest,
} from '../auth/decorators/current-request-decorator.js';
import { Public } from '../auth/decorators/public-decorator.js';
import type { Query as Params } from './entities/tool-query.js';
import { ToolTokenGuard } from './tool-token-guard.js';
import { EstimateDayUseCase } from './use-case/estimate-day.js';
import { FindAnomaliesUseCase } from './use-case/find-anomalies.js';
import { QueryRecordsUseCase } from './use-case/query-records.js';
import { ReadReferenceUseCase } from './use-case/read-reference.js';

// Lecture seule : uniquement des @Get. @Public() ne va jamais sans ToolTokenGuard.
@Public()
@UseGuards(ToolTokenGuard)
@UseInterceptors(ToolDataInterceptor)
@Controller('assistant/tools')
export class ToolsController {
  constructor(
    private readonly records: QueryRecordsUseCase,
    private readonly anomalies: FindAnomaliesUseCase,
    private readonly reference: ReadReferenceUseCase,
    private readonly estimates: EstimateDayUseCase,
    private readonly listChanges: ListChangesUseCase,
  ) {}

  @Get('operations')
  operations(@Query() query: Params) {
    return this.records.operations(query);
  }

  @Get('quantities')
  quantities(@Query() query: Params) {
    return this.records.quantities(query);
  }

  @Get('summary')
  summary(@Query() query: Params) {
    return this.records.summary(query);
  }

  @Get('compare')
  compare(@Query() query: Params) {
    return this.records.compare(query);
  }

  @Get('days')
  days(@Query() query: Params) {
    return this.records.days(query);
  }

  @Get('days/:date')
  day(@Param('date') date: string) {
    return this.records.day(date);
  }

  @Get('anomalies')
  findAnomalies(@Query() query: Params) {
    return this.anomalies.exec(query);
  }

  @Get('forecast')
  forecast(@Query() query: Params) {
    return this.estimates.exec(query);
  }

  /** Comme l'écran « Modifications » : réservé à l'admin et au développeur. */
  @Get('changes')
  changes(
    @Query() query: Params,
    @CurrentRequest() request: AuthenticatedRequest,
  ) {
    if (request.user.role === 'agent') {
      throw new BusinessError(
        'forbidden',
        'Les modifications sont réservées à l’admin.',
      );
    }
    return this.listChanges.exec(query['from'], query['to']);
  }

  @Get('reference')
  readReference(@CurrentRequest() request: AuthenticatedRequest) {
    return this.reference.reference(request.user.role);
  }

  @Get('documents')
  documents(@Query() query: Params) {
    return this.reference.documents(query);
  }
}
