import { Controller, Sse } from '@nestjs/common';
import { interval, map, merge } from 'rxjs';
import { JournalEventsService } from '../../services/journal-events-service.js';

@Controller('events')
export class JournalEventsController {
  constructor(private readonly events: JournalEventsService) {}

  @Sse()
  stream() {
    return merge(
      this.events.stream.pipe(map((data) => ({ type: 'journal', data }))),
      // Empêche les intermédiaires de couper une connexion silencieuse.
      interval(30_000).pipe(map(() => ({ type: 'ping', data: {} }))),
    );
  }
}
