// « npm run db:seed » installe les rubriques. « npm run db:test:reset » vide la base de test
// et y ajoute les comptes de test.
import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { HashService } from '../src/services/hash-service.js';
import { db } from '../src/services/prisma-service.js';

// Mot de passe des seuls comptes de test, jamais valable hors d'une base « _test ».
export const TEST_PASSWORD = 'test-rtn-2026';

// Ordre du menu (docs/DESIGN.md). Sans étiquette par défaut : à choisir à la saisie.
const CATEGORIES = [
  ['vente-tsena', 'Vente Tsena', 'in'],
  ['depenses', 'Dépenses', 'out'],
  ['vente-gros-paye', 'Vente gros payé', 'in'],
  ['vola-autre', 'Vola autre', null],
  ['mvola', 'Mvola', null],
  ['vente-gros-livre', 'Vente gros livré', 'neutral'],
  ['transfer', 'Transfer', null],
  ['achat-tsena', 'Achat avy @Tsena', 'out'],
  ['non-livre', 'Non livré', 'neutral'],
  ['arrivage', 'Arrivage', 'neutral'],
] as const;

/** Sans danger sur une base réelle : n'ajoute que les rubriques manquantes. */
export async function seedCategories() {
  for (const [position, [id, name, defaultDirection]] of CATEGORIES.entries()) {
    if (await db.orm.public.Category.where({ id }).first()) continue;
    await db.orm.public.Category.create({
      id,
      name,
      defaultDirection,
      position,
    });
  }
}

const isTestDatabase = () => {
  const url = new URL(process.env['DATABASE_URL']!);
  return (
    ['127.0.0.1', 'localhost'].includes(url.hostname) &&
    url.pathname.endsWith('_test')
  );
};

export async function seedTestDatabase() {
  if (!isTestDatabase()) {
    throw new Error(
      'Refus : DATABASE_URL ne désigne pas une base locale « _test ».',
    );
  }
  await db.orm.public.Session.where((s) => s.userId.gt(0)).deleteAll();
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

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (process.argv.includes('--test')) {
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
