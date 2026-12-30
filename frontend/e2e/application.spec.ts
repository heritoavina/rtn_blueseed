import { execSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { toCsv } from '../src/utils/csv';

// Écrans du plan A, sur la base de démo « rtn_test ».
test.beforeEach(() => {
  execSync('npm run db:test:demo', { cwd: '../backend', stdio: 'pipe' });
});

async function connecter(page: Page, identifiant: string) {
  await page.goto('/#/login');
  await page.getByLabel('Identifiant').fill(identifiant);
  await page.getByLabel('Mot de passe').fill('test-rtn-2026');
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page.getByLabel('Se déconnecter')).toBeVisible();
}

test('A1 aucune requête vers un autre domaine', async ({ page, baseURL }) => {
  const dehors: string[] = [];
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (url.protocol.startsWith('http') && url.host !== new URL(baseURL!).host) {
      dehors.push(r.url());
    }
  });
  await connecter(page, 'agent');
  await expect(page.getByRole('heading', { name: 'Tableau de bord' })).toBeVisible();
  expect(dehors).toEqual([]);
});

test('A3 le tableau de bord suit une saisie faite ailleurs', async ({ page, browser }) => {
  await connecter(page, 'agent');
  await page.getByRole('button', { name: 'Aujourd’hui' }).click();
  const depenses = page.getByTestId('card-expense');
  await expect(depenses).toContainText('Ar');
  const avant = await depenses.innerText();

  const autre = await (await browser.newContext()).newPage();
  await connecter(autre, 'admin');
  await autre.getByRole('button', { name: 'Nouvelle opération' }).click();
  await autre.getByRole('combobox', { name: 'Rubrique' }).click();
  await autre.getByRole('option', { name: 'Dépenses' }).click();
  await autre.getByLabel('Libellé').fill('Essence');
  await autre.getByLabel('Montant (Ar)').fill('12 345');
  await autre.getByLabel('Montant (Ar)').press('Enter');
  await expect(page.getByRole('cell', { name: 'Essence' })).toBeVisible();
  await expect(depenses).not.toHaveText(avant, { useInnerText: true });
  await autre.context().close();
});

test('A4 calendrier, historique et comparaison en lecture seule', async ({ page }) => {
  await connecter(page, 'dev');
  await page.goto('/#/calendar');
  await expect(page.getByTestId('day-today')).toContainText('Brouillon');
  const mois = await page.getByTestId('month').innerText();
  await page.getByRole('button', { name: 'Mois précédent' }).click();
  await expect(page.getByTestId('month')).not.toHaveText(mois);

  await page.goto('/#/history');
  const cases = page.getByRole('checkbox');
  await cases.nth(0).click();
  await cases.nth(1).click();
  await page.getByRole('button', { name: 'Comparer' }).click();
  await expect(page.getByRole('dialog')).toContainText('Vente Tsena');
});

test('A5 la date se choisit sur une rubrique', async ({ page }) => {
  await connecter(page, 'agent');
  await page.goto('/#/categories/vente-tsena');
  await expect(page.getByLabel('Libellé')).toBeVisible();
  const hier = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  await page.getByLabel('Date', { exact: true }).fill(hier);
  await expect(page).toHaveURL(new RegExp(`date=${hier}`));
  await expect(page.getByLabel('Libellé')).toHaveCount(0);
});

test('A6 export CSV du jour', async ({ page }) => {
  await connecter(page, 'agent');
  await page.goto('/#/journal');
  const attente = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter en CSV' }).click();
  const texte = await readFile(await (await attente).path(), 'utf8');
  expect(texte.startsWith('\uFEFFDate;Rubrique;Libellé')).toBe(true);
});

test('A6 une cellule piégée est neutralisée, les accents conservés', () => {
  const csv = toCsv([['=1+1', '+2', '-3', '@x', 'Dépôt ; "a"', -500]]);
  expect(csv).toBe('\uFEFF\'=1+1;\'+2;\'-3;\'@x;"Dépôt ; ""a""";-500\r\n');
});

test('A7 créer et désactiver un compte', async ({ page }) => {
  await connecter(page, 'admin');
  await page.goto('/#/admin/users');
  await page.getByRole('button', { name: 'Nouveau compte' }).click();
  await page.getByLabel('Identifiant').fill('nirina');
  await page.getByRole('button', { name: 'Créer le compte' }).click();
  await expect(page.getByRole('dialog')).toContainText('Mot de passe provisoire');
  await page.getByRole('button', { name: 'J’ai noté le mot de passe' }).click();
  await page.getByRole('button', { name: 'Désactiver nirina' }).click();
  await expect(page.getByRole('button', { name: 'Réactiver nirina' })).toBeVisible();
  // Un admin ne gère que les agents.
  await expect(page.getByRole('button', { name: 'Désactiver dev' })).toHaveCount(0);
});

test('A11 récapitulation d’une période et export', async ({ page }) => {
  await connecter(page, 'agent');
  await page.goto('/#/history/recap');
  await expect(page.getByRole('cell', { name: 'Vente Tsena' })).toBeVisible();
  const attente = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter en CSV' }).click();
  const texte = await readFile(await (await attente).path(), 'utf8');
  expect(texte.split('\r\n').length).toBeGreaterThan(20);
});
