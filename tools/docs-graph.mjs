#!/usr/bin/env node
// Graphe des docs : noeuds = .md, arêtes = liens relatifs. Usage :
//   node tools/docs-graph.mjs find <mots…> | neighbors <doc> | check | stale | mermaid | hook
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MAX_ROOT_LINES = 60;
const FIELDS = ['title', 'when', 'tags', 'covers', 'reviewed'];

const git = (...args) =>
  execFileSync('git', ['-c', 'core.quotePath=false', ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 1 << 26,
  });
const lines = (s) => s.split('\n').filter(Boolean);
const read = (f) => readFileSync(join(ROOT, f), 'utf8').replace(/\r/g, '');
const norm = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
// Fichiers suivis ou nouveaux : les dossiers ignorés (node_modules, dist…) sont exclus par git.
const files = () =>
  lines(git('ls-files', '-co', '--exclude-standard')).filter((f) => existsSync(join(ROOT, f)));

function frontMatter(text) {
  const block = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!block) return { meta: {}, body: text };
  const meta = {};
  for (const line of block[1].split('\n')) {
    const m = /^(\w+):\s*(.*)$/.exec(line);
    if (!m) continue;
    const value = m[2].trim();
    meta[m[1]] = value.startsWith('[')
      ? value.slice(1, -1).split(',').map((v) => v.trim()).filter(Boolean)
      : value;
  }
  return { meta, body: text.slice(block[0].length) };
}

function load() {
  const docs = new Map();
  for (const file of files().filter((f) => f.endsWith('.md'))) {
    const text = read(file);
    const { meta, body } = frontMatter(text);
    const prose = body.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
    const links = [];
    const broken = [];
    for (const [, target] of prose.matchAll(/\]\(\s*<?([^)\s>]+)>?[^)]*\)/g)) {
      if (/^([a-z]+:|#)/i.test(target)) continue;
      const path = posix.normalize(posix.join(posix.dirname(file), decodeURI(target.split('#')[0])));
      if (!existsSync(join(ROOT, path))) broken.push(target);
      else if (path.endsWith('.md')) links.push(path);
    }
    // Un import « @fichier.md » en début de ligne est aussi une arête.
    for (const [, target] of prose.matchAll(/^@(\S+\.md)\s*$/gm)) {
      links.push(posix.join(posix.dirname(file), target));
    }
    docs.set(file, { meta, body, text, links: [...new Set(links)], broken });
  }
  return docs;
}

const incoming = (docs, file) => [...docs].filter(([, d]) => d.links.includes(file)).map(([f]) => f);
const isRoot = (f) => /(^|\/)(CLAUDE|AGENTS)\.md$/.test(f);

function check(docs) {
  const problems = [];
  for (const [file, doc] of docs) {
    for (const link of doc.broken) problems.push(`lien cassé : ${file} → ${link}`);
    if (file.startsWith('docs/')) {
      const missing = FIELDS.filter((k) => !(k in doc.meta) || (k !== 'reviewed' && !doc.meta[k].length && k !== 'covers'));
      if (missing.length) problems.push(`front matter incomplet : ${file} (${missing.join(', ')})`);
    }
    if (file === 'CLAUDE.md' || file === 'AGENTS.md') {
      const own = doc.text.replace(/<!-- BEGIN[\s\S]*?<!-- END[^>]*-->\n?/g, '').trimEnd().split('\n').length;
      if (own > MAX_ROOT_LINES) problems.push(`trop long : ${file} (${own} lignes, ${MAX_ROOT_LINES} au plus)`);
    }
  }
  const seen = new Set([...docs.keys()].filter(isRoot));
  for (const file of seen) for (const next of docs.get(file)?.links ?? []) if (docs.has(next)) seen.add(next);
  for (const file of docs.keys()) {
    if (file.startsWith('docs/') && !seen.has(file)) problems.push(`doc inaccessible depuis la carte : ${file}`);
  }
  return problems;
}

const toRegex = (glob) =>
  new RegExp(
    '^' +
      glob
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*\*\/?|\*/g, (m) => (m === '*' ? '[^/]*' : '.*')) +
      '(/.*)?$',
  );

const localDate = (ms) => new Date(ms).toLocaleDateString('en-CA');

/** Date de dernière modification de chaque fichier : disque si non commité, sinon dernier commit. */
function changeDates() {
  const dates = new Map();
  let date;
  for (const line of lines(git('log', '--format=%x01%cs', '--name-only', '--no-renames'))) {
    if (line.startsWith('\x01')) date = line.slice(1);
    else if (!dates.has(line)) dates.set(line, date);
  }
  for (const line of lines(git('status', '--porcelain', '-uall', '--no-renames'))) {
    const file = line.slice(3);
    const path = join(ROOT, file);
    dates.set(file, localDate(existsSync(path) ? statSync(path).mtimeMs : Date.now()));
  }
  return dates;
}

function stale(docs) {
  const problems = [];
  const dates = changeDates();
  for (const [file, doc] of docs) {
    if (!file.startsWith('docs/')) continue;
    if (!doc.meta.reviewed) {
      problems.push(`périmé : ${file} (jamais vérifié)`);
      continue;
    }
    const patterns = (doc.meta.covers || []).map(toRegex);
    const late = [...dates].find(([f, d]) => d > doc.meta.reviewed && patterns.some((p) => p.test(f)));
    if (late) problems.push(`périmé : ${file} (${late[0]} modifié le ${late[1]}, vérifié le ${doc.meta.reviewed})`);
  }
  return problems;
}

function find(docs, words) {
  const terms = words.map(norm);
  const score = ([, { meta, body }]) => {
    const zones = [
      [[].concat(meta.tags ?? []).join(' '), 16],
      [meta.title ?? '', 8],
      [meta.when ?? '', 4],
      [(body.match(/^#+ .*$/gm) ?? []).join(' '), 2],
      [body, 1],
    ];
    return terms.reduce((t, term) => t + zones.reduce((s, [zone, w]) => s + (norm(zone).includes(term) ? w : 0), 0), 0);
  };
  const found = [...docs].map((e) => [e, score(e)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);
  for (const [[file, doc]] of found.slice(0, 5)) {
    console.log(`${file} — ${doc.meta.title ?? ''}\n  quand : ${doc.meta.when ?? '-'}`);
    console.log(`  vers : ${doc.links.join(', ') || '-'}\n  depuis : ${incoming(docs, file).join(', ') || '-'}`);
  }
  if (!found.length) console.log('aucun doc trouvé');
}

function report(problems) {
  console.log(problems.join('\n') || 'ok');
  process.exitCode = problems.length ? 1 : 0;
}

const [command, ...args] = process.argv.slice(2);
if (command === 'find' && args.length) find(load(), args);
else if (command === 'neighbors' && args[0]) {
  const docs = load();
  const file = posix.normalize(args[0]);
  if (!docs.has(file)) report([`doc inconnu : ${file}`]);
  else console.log(`vers : ${docs.get(file).links.join(', ') || '-'}\ndepuis : ${incoming(docs, file).join(', ') || '-'}`);
} else if (command === 'check') report(check(load()));
else if (command === 'stale') report(stale(load()));
else if (command === 'mermaid') {
  const docs = load();
  const id = (f) => f.replace(/\W/g, '_');
  console.log('graph LR');
  for (const [file, doc] of docs) for (const to of doc.links) console.log(`  ${id(file)}["${file}"] --> ${id(to)}["${to}"]`);
} else if (command === 'hook') {
  // Hook Stop de Claude Code : code 2 = la liste revient à Claude ; jamais deux fois de suite.
  let input = {};
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    // entrée absente ou illisible : on contrôle quand même
  }
  if (!input.stop_hook_active) {
    const docs = load();
    const problems = [...check(docs), ...stale(docs)];
    if (problems.length) {
      console.error(`Docs à mettre à jour (relire le code couvert avant de changer « reviewed ») :\n${problems.join('\n')}`);
      process.exitCode = 2;
    }
  }
} else {
  console.error('usage : docs-graph.mjs find <mots…> | neighbors <doc> | check | stale | mermaid | hook');
  process.exitCode = 1;
}
