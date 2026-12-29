import { Injectable } from '@nestjs/common';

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
    return format.format(new Date());
  }
}
