// Lance une commande avec la base locale de test : node tools/avec-base-test.mjs <commande…>
// TEST_DB (défaut rtn_test) et TEST_PORT_API permettent deux séries de tests en parallèle.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]),
);
const base = process.env.TEST_DB || 'rtn_test';
if (!/^[a-z0-9_]+_test$/.test(base)) {
  console.error(`Refus : TEST_DB « ${base} » doit finir par « _test ».`);
  process.exit(1);
}
const url = `postgresql://rtn:${encodeURIComponent(env.POSTGRES_PASSWORD)}@127.0.0.1:${env.POSTGRES_PORT || 5432}/${base}`;

const [commande, ...args] = process.argv.slice(2);
const { status } = spawnSync(commande, args, {
  stdio: 'inherit',
  env: {
    ...process.env,
    DATABASE_URL: url,
    ...(process.env.TEST_PORT_API && { PORT: process.env.TEST_PORT_API }),
  },
  shell: process.platform === 'win32',
});
process.exit(status ?? 1);
