import { Injectable } from '@nestjs/common';
import { JournalRepositoryPrisma } from '../journal-repository-prisma.js';
import { JournalWrite } from './journal-write.js';

@Injectable()
export class DeleteOperationUseCase {
  constructor(
    private readonly journals: JournalRepositoryPrisma,
    private readonly write: JournalWrite,
  ) {}

  async exec(date: string, id: number) {
    this.write.requireToday(date);
    return this.write.done(await this.journals.deleteOperation(date, id), date);
  }
}
