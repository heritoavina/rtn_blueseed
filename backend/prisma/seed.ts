// « npm run db:seed » installe les rubriques. « npm run db:test:reset » vide la base de test
// et y ajoute les comptes de test.
import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { ClockService } from '../src/services/clock-service.js';
import { HashService } from '../src/services/hash-service.js';
import { db } from '../src/services/prisma-service.js';
import { isTestDatabase } from '../src/services/test-database.js';
import { demoHistory } from './demo-history.js';

// Mot de passe des seuls comptes de test, jamais valable hors d'une base « _test ».
export const TEST_PASSWORD = 'test-rtn-2026';

// Ordre du menu (docs/DESIGN.md). Étiquette donnée : toujours celle-là. Sans étiquette : à choisir à la saisie.
const CATEGORIES = [
  ['vente-tsena', 'Vente Tsena', 'in'],
  ['depenses', 'Dépenses', 'out'],
  ['vente-gros-paye', 'Vente gros payé', 'in'],
  ['vola-autre', 'Vola autre', null],
  ['mvola', 'Mvola', null],
  ['vente-gros-livre', 'Vente gros livré', 'in'],
  ['transfer', 'Transfer', null],
  ['achat-tsena', 'Achat avy @Tsena', null],
  ['non-livre', 'Non livré', null],
  ['arrivage', 'Arrivage', null],
  ['paye-taloha', 'Payé taloha', 'in'],
] as const;

/** Sans danger sur une base réelle : ajoute les rubriques manquantes et met à jour leur étiquette, sans toucher aux lignes. */
export async function seedCategories() {
  for (const [position, [id, name, defaultDirection]] of CATEGORIES.entries()) {
    const known = await db.orm.public.Category.where({ id }).first();
    if (known) {
      if (known.defaultDirection !== defaultDirection) {
        await db.orm.public.Category.where({ id }).updateAll({
          defaultDirection,
        });
      }
      continue;
    }
    await db.orm.public.Category.create({
      id,
      name,
      defaultDirection,
      position,
    });
  }
}

export async function seedTestDatabase() {
  if (!isTestDatabase()) {
    throw new Error(
      'Refus : DATABASE_URL ne désigne pas une base locale « _test ».',
    );
  }
  await db.orm.public.Session.where((s) => s.userId.gt(0)).deleteAll();
  await db.orm.public.ChatMessage.where((m) => m.id.gt(0)).deleteAll();
  await db.orm.public.Conversation.where((c) => c.id.gt(0)).deleteAll();
  await db.orm.public.OperationHistory.where((h) => h.id.gt(0)).deleteAll();
  await db.orm.public.Operation.where((o) => o.id.gt(0)).deleteAll();
  await db.orm.public.Journal.where((j) => j.version.gte(0)).deleteAll();
  await db.orm.public.User.where((u) => u.id.gt(0)).deleteAll();
  await seedCategories();

  const passwordHash = await new HashService().hash(TEST_PASSWORD);
  for (const [username, role] of [
    ['admin', 'admin'],
    ['agent', 'agent'],
    ['dev', 'developer'],
  ] as const) {
    await db.orm.public.User.create({
      username,
      role,
      passwordHash,
      mustChangePassword: false,
    });
  }
}

/** Remet la base de test à zéro puis y ajoute 90 jours d'opérations fictives. */
export async function seedDemoHistory(today: string) {
  await seedTestDatabase();
  const agent = (await db.orm.public.User.where({
    username: 'agent',
  }).first())!;
  const { journals, operations } = demoHistory(today);
  for (const { date, validated } of journals) {
    await db.orm.public.Journal.create({
      date,
      ...(validated && {
        validatedAt: BigInt(Date.parse(`${date}T15:00:00Z`)),
        validatedBy: agent.id,
      }),
    });
  }
  for (const { date, amount, ...operation } of operations) {
    await db.orm.public.Operation.create({
      ...operation,
      amount: BigInt(amount),
      journalDate: date,
      createdBy: agent.id,
    });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (process.argv.includes('--demo')) {
    await seedDemoHistory(new ClockService().today());
    console.log('Base de test remplie avec 90 jours de démo.');
  } else if (process.argv.includes('--test')) {
    await seedTestDatabase();
    console.log(
      'Base de test réinitialisée : rubriques et comptes admin, agent, dev.',
    );
  } else {
    await seedCategories();
    console.log('Rubriques installées.');
  }
  await db.close();
}
