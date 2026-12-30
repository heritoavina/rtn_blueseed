import { Injectable } from '@nestjs/common';
import { readdir, readFile } from 'node:fs/promises';
import { ClockService } from '../../../services/clock-service.js';
import { CategoryRepositoryPrisma } from '../../category/category-repository-prisma.js';
import { matchesText } from '../../report/entities/report-entity.js';
import type { Role } from '../../user/entities/user-entity.js';
import { weekdayOf } from '../entities/anomaly-entity.js';
import { text, type Query } from '../entities/tool-query.js';

// backend/assistant-docs, depuis src/ comme depuis dist/.
const DOCUMENTS = new URL('../../../../assistant-docs/', import.meta.url);

const RULES = [
  'Montants en Ariary, entiers.',
  'Solde = entrées − dépenses. Les lignes « neutre » sont affichées, jamais comptées.',
  'Étiquettes : in = entrée, out = dépense, neutral = neutre.',
  'Journée : open = en cours, validated = validée, locked = passée sans validation.',
  'Les étiquettes par défaut des rubriques et les règles par rubrique ne sont pas encore confirmées.',
];

@Injectable()
export class ReadReferenceUseCase {
  constructor(
    private readonly categories: CategoryRepositoryPrisma,
    private readonly clock: ClockService,
  ) {}

  async reference(role: Role) {
    const today = this.clock.today();
    return {
      today,
      weekday: weekdayOf(today),
      role,
      rules: RULES,
      categories: await this.categories.list(),
    };
  }

  /** Paragraphes des documents de l'entreprise qui contiennent la recherche. */
  async documents(query: Query) {
    const q = text(query, 'q');
    if (!q) return [];
    const files = (await readdir(DOCUMENTS)).filter(
      (f) => f.endsWith('.md') && f !== 'README.md',
    );
    const found: { file: string; excerpt: string }[] = [];
    for (const file of files.sort()) {
      const content = await readFile(new URL(file, DOCUMENTS), 'utf8');
      for (const paragraph of content.split(/\r?\n\s*\r?\n/)) {
        if (matchesText(paragraph, q))
          found.push({ file, excerpt: paragraph.trim().slice(0, 600) });
      }
    }
    return found.slice(0, 10);
  }
}
