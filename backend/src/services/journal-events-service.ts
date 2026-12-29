import { Injectable } from '@nestjs/common';
import { Subject } from 'rxjs';

// shortcut: diffusion en mémoire, une seule instance du serveur ; LISTEN/NOTIFY si on en ajoute.
@Injectable()
export class JournalEventsService {
  private readonly subject = new Subject<{ date: string }>();
  readonly stream = this.subject.asObservable();

  journalChanged(date: string) {
    this.subject.next({ date });
  }
}
