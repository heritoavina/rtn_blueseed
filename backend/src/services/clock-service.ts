import { Injectable } from '@nestjs/common';
import { isTestDatabase } from './test-database.js';

const format = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Indian/Antananarivo',
});

@Injectable()
export class ClockService {
  now() {
    return Date.now();
  }

  /** Date du jour à Madagascar, au format AAAA-MM-JJ. */
  today() {
    // Date figée pour l'évaluation de l'assistant, jamais sur une base réelle.
    const frozen = process.env['CLOCK_TODAY'];
    if (frozen && isTestDatabase()) return frozen;
    return format.format(new Date());
  }
}
