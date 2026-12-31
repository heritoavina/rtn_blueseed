import { Injectable } from '@nestjs/common';
import { BusinessError } from '../../../common/errors/business-error.js';
import { ClockService } from '../../../services/clock-service.js';
import type { User } from '../../user/entities/user-entity.js';
import { ConversationRepositoryPrisma } from '../conversation-repository-prisma.js';
import { AskAssistantUseCase } from './ask-assistant.js';
import { eveningDate } from '../entities/evening-entity.js';
import { EveningReportUseCase } from './evening-report.js';

const HISTORY = 20;
const MAX_TEXT = 8000;
const MAX_TITLE = 60;

const unknown = (): never => {
  throw new BusinessError('not-found', 'Conversation introuvable.');
};

/** Question posée dans une conversation gardée : l'historique vient de la base, jamais du navigateur. */
@Injectable()
export class ConverseUseCase {
  constructor(
    private readonly ask: AskAssistantUseCase,
    private readonly conversations: ConversationRepositoryPrisma,
    private readonly clock: ClockService,
    private readonly evening: EveningReportUseCase,
  ) {}

  async exec(
    raw: unknown,
    user: Pick<User, 'id' | 'role'>,
    stopped: () => boolean = () => false,
  ) {
    const body = (raw ?? {}) as Record<string, unknown>;
    const conversationId =
      body['conversationId'] === undefined || body['conversationId'] === null
        ? null
        : await this.check(user.id, body['conversationId']);
    const replace = conversationId !== null && body['replace'] === true;
    const saved = conversationId
      ? await this.conversations.messages(conversationId)
      : [];
    const history = saved
      .slice(0, replace ? -2 : undefined)
      .slice(-HISTORY)
      .map(({ role, text }) => ({ role, text: text.slice(0, MAX_TEXT) }));

    const reply = await this.ask.exec(
      { message: body['message'], history },
      user,
    );
    const date = eveningDate(body['message'] as string, this.clock.today());
    const data = date
      ? await this.evening.exec(date, user.role)
      : 'data' in reply
        ? reply.data
        : undefined;
    const answered = { ...reply, ...(data ? { data } : {}) };
    if (stopped()) return { ...answered, conversationId };
    const id = await this.conversations.append({
      userId: user.id,
      conversationId,
      question: (body['message'] as string).trim(),
      ...answered,
      replace,
      at: this.clock.now(),
    });
    return { ...answered, conversationId: id };
  }

  list(userId: number, search: unknown) {
    return this.conversations.list(
      userId,
      typeof search === 'string' ? search.slice(0, 200) : '',
    );
  }

  async read(userId: number, id: unknown) {
    return this.conversations.messages(await this.check(userId, id));
  }

  async rename(userId: number, id: unknown, raw: unknown) {
    const { title } = (raw ?? {}) as { title?: unknown };
    const text = typeof title === 'string' ? title.trim() : '';
    if (!text || text.length > MAX_TITLE) {
      throw new BusinessError(
        'invalid',
        `Titre obligatoire, ${MAX_TITLE} caractères au plus.`,
      );
    }
    if (!(await this.conversations.rename(userId, Number(id), text))) unknown();
  }

  async delete(userId: number, id: unknown) {
    if (
      !(await this.conversations.delete(userId, await this.check(userId, id)))
    )
      unknown();
  }

  private async check(userId: number, raw: unknown) {
    const id = Number(raw);
    if (!Number.isInteger(id) || id < 1 || id > 2_147_483_647) return unknown();
    return (await this.conversations.owns(userId, id)) ? id : unknown();
  }
}
