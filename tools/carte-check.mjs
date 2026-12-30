// Vérifie que le front, le back et la carte racontent la même chose : node tools/carte-check.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = fileURLToPath(new URL('..', import.meta.url));
const CARTE = 'docs/carte-fonctionnalites.md';
const lire = (f) => readFileSync(join(RACINE, f), 'utf8');
const IGNORES = new Set(['node_modules', 'dist', 'test-results', 'playwright-report']);

function fichiers(dossier) {
  return readdirSync(join(RACINE, dossier), { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith('.') || IGNORES.has(e.name)) return [];
    const chemin = `${dossier}/${e.name}`;
    return e.isDirectory() ? fichiers(chemin) : [chemin];
  });
}

const segments = (chemin) => chemin.split('?')[0].split('/').filter(Boolean);

// Routes du backend : @Controller('x') puis @Get('y'), @Post(), @Sse()…
const routes = fichiers('backend/src')
  .filter((f) => /[.-]controller\.ts$/.test(f))
  .flatMap((f) => {
    const code = lire(f);
    const prefixe = /@Controller\(\s*'([^']*)'/.exec(code)?.[1] ?? '';
    return [...code.matchAll(/@(Get|Post|Put|Patch|Delete|Sse)\(\s*(?:'([^']*)')?\s*\)/g)].map(
      ([, verbe, chemin = '']) => ({
        methode: verbe === 'Sse' ? 'GET' : verbe.toUpperCase(),
        chemin: segments(`${prefixe}/${chemin}`),
        fichier: f,
      }),
    );
  });

// Appels du front : api<T>('/x', 'POST') et new EventSource('/api/x').
const front = fichiers('frontend/src').filter((f) => /\.(ts|vue)$/.test(f));
const appels = front.flatMap((f) => {
  const code = lire(f).replace(/\$\{[^}]*\}/g, ':p');
  const http = [
    ...code.matchAll(/\bapi(?:<[^(]*>)?\(\s*(['`])(\/[^'`]*)\1(?:\s*,\s*'([A-Z]+)')?/g),
  ].map(([, , chemin, methode = 'GET']) => ({ methode, chemin: segments(chemin), fichier: f }));
  const sse = [...code.matchAll(/new EventSource\(\s*'\/api(\/[^']*)'/g)].map(([, chemin]) => ({
    methode: 'GET',
    chemin: segments(chemin),
    fichier: f,
  }));
  return [...http, ...sse];
});

const correspond = (appel, route) =>
  appel.methode === route.methode &&
  appel.chemin.length === route.chemin.length &&
  route.chemin.every((s, i) => s.startsWith(':') || s === appel.chemin[i]);

const erreurs = [];
const avertissements = [];
const nom = (r) => `${r.methode} /${r.chemin.join('/')}`;

for (const a of appels) {
  if (!routes.some((r) => correspond(a, r))) {
    erreurs.push(`appel sans route : ${nom(a)} (${a.fichier})`);
  }
}
for (const r of routes) {
  if (!appels.some((a) => correspond(a, r))) avertissements.push(`route non utilisée : ${nom(r)}`);
}

const pages = front.filter((f) => f.startsWith('frontend/src/pages/') && f.endsWith('.vue'))
  .filter((f) => !f.includes('/components/'));

if (!existsSync(join(RACINE, CARTE))) {
  erreurs.push(`carte absente : ${CARTE}`);
} else {
  const carte = lire(CARTE);
  for (const [, cite] of carte.matchAll(/`([\w@.:-]+(?:\/[\w@.:-]+)+\.(?:ts|vue|mjs|md|json|yml))`/g)) {
    if (!existsSync(join(RACINE, cite))) erreurs.push(`fichier cité absent : ${cite}`);
  }
  for (const p of pages) {
    if (!carte.includes(p)) avertissements.push(`page non citée : ${relative('frontend/src', p)}`);
  }
}

console.log(`carte:check — ${routes.length} routes, ${appels.length} appels, ${pages.length} pages`);
for (const e of erreurs) console.log(`ERREUR  ${e}`);
for (const a of avertissements) console.log(`attention  ${a}`);
console.log(`${erreurs.length} erreur(s), ${avertissements.length} avertissement(s)`);
try {
  const git = (...args) => execFileSync('git', args, { cwd: RACINE, encoding: 'utf8' }).trim();
  const modifies = git('status', '--porcelain').split('\n').filter(Boolean).length;
  console.log(`git : ${modifies} entrée(s) non commitée(s), dernier commit ${git('log', '-1', '--format=%h %s')}`);
} catch {
  console.log('git : indisponible');
}
process.exit(erreurs.length ? 1 : 0);
