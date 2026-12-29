import { Global, Module } from '@nestjs/common';
import { ClockService } from './clock-service.js';
import { HashService } from './hash-service.js';
import { JournalEventsService } from './journal-events-service.js';
import { TokenService } from './token-service.js';

const services = [
  ClockService,
  HashService,
  JournalEventsService,
  TokenService,
];

@Global()
@Module({ providers: services, exports: services })
export class ServicesModule {}
