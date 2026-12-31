import { Injectable } from '@nestjs/common';
import { db } from '../../services/prisma-service.js';
import { matchesText } from '../report/entities/report-entity.js';
import type { DataBlock } from './entities/data-block.js';
import type { Source } from './use-case/ask-assistant.js';

export interface Message {
  role: 'user' | 'assistant';
  text: string;
  sources: Source[];
  data: DataBlock[];
}

/** Chaque lecture et chaque écriture filtre sur l'auteur : personne ne lit la conversation d'un autre. */
@Injectable()
export class ConversationRepositoryPrisma {
  async list(userId: number, search: string) {
    const rows = await db.orm.public.Conversation.where({ userId })
      .orderBy((c) => c.updatedAt.desc())
      .all();
    // shortcut: recherche en mémoire, une requête par conversation ; en SQL si la lenteur se voit.
    const found = [];
    for (const { id, title, updatedAt } of rows) {
      const messages = await this.messages(id);
      const inside =
        !search ||
        matchesText(title, search) ||
        messages.some((m) => matchesText(m.text, search));
      const preview = (messages.at(-1)?.text ?? '')
        .replace(/[*#|_`]/g, '')
        .replace(/\s+/g, ' ')
        .slice(0, 80);
      if (inside)
        found.push({ id, title, updatedAt: Number(updatedAt), preview });
    }
    return found;
  }

  async owns(userId: number, id: number) {
    return (
      (await db.orm.public.Conversation.where({ id, userId }).first()) !== null
    );
  }

  async messages(conversationId: number): Promise<Message[]> {
    const rows = await db.orm.public.ChatMessage.where({ conversationId })
      .orderBy((m) => m.id.asc())
      .all();
    return rows.map((m) => ({
      role: m.role as Message['role'],
      text: m.text,
      sources: (m.sources ?? []) as unknown as Source[],
      data: (m.data ?? []) as unknown as DataBlock[],
    }));
  }

  /** Enregistre la question et sa réponse ensemble ; `replace` remplace la dernière paire. */
  async append(input: {
    userId: number;
    conversationId: number | null;
    question: string;
    answer: string;
    sources: Source[];
    data?: DataBlock[];
    replace: boolean;
    at: number;
  }) {
    const { userId, question, answer, sources, data = [], replace, at } = input;
    return db.transaction(async (tx) => {
      const updatedAt = BigInt(at);
      const id =
        input.conversationId ??
        (
          await tx.orm.public.Conversation.create({
            userId,
            title: question.slice(0, 60),
            updatedAt,
          })
        ).id;
      await tx.orm.public.Conversation.where({ id }).updateAll({ updatedAt });
      if (replace) {
        const last = await tx.orm.public.ChatMessage.where({
          conversationId: id,
        })
          .orderBy((m) => m.id.desc())
          .all();
        for (const { id: messageId } of last.slice(0, 2)) {
          await tx.orm.public.ChatMessage.where({ id: messageId }).deleteAll();
        }
      }
      await tx.orm.public.ChatMessage.create({
        conversationId: id,
        role: 'user',
        text: question,
      });
      await tx.orm.public.ChatMessage.create({
        conversationId: id,
        role: 'assistant',
        text: answer,
        sources: sources.map((s) => ({ ...s })),
        data: JSON.parse(JSON.stringify(data)),
      });
      return id;
    });
  }

  async rename(userId: number, id: number, title: string) {
    const rows = await db.orm.public.Conversation.where({
      id,
      userId,
    }).updateAll({
      title,
    });
    return rows.length > 0;
  }

  async delete(userId: number, id: number) {
    if (!(await this.owns(userId, id))) return false;
    await db.orm.public.Conversation.where({ id, userId }).deleteAll();
    return true;
  }
}
