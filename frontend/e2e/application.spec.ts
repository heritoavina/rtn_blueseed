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
  await expect(page.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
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
  const depenses = page.getByRole('region', { name: 'Dépenses' });
  await expect(depenses).toContainText('Total');
  const avant = await depenses.locator('tfoot').innerText();

  const autre = await (await browser.newContext()).newPage();
  await connecter(autre, 'admin');
  await autre.goto('/#/categories/depenses');
  await autre.getByRole('button', { name: 'Ajouter une ligne' }).click();
  const ligne = autre.locator('table.lines tbody tr:not([data-id])');
  await ligne.getByLabel('Libellé').fill('Essence');
  await ligne.getByLabel('Montant').fill('12 345');
  await ligne.getByLabel('Montant').press('Enter');
  await expect(depenses.getByRole('cell', { name: 'Essence' })).toBeVisible();
  await expect(depenses.locator('tfoot')).not.toHaveText(avant, { useInnerText: true });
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

test('A5 une rubrique liste ses lignes : numéro, libellé, montant', async ({ page }) => {
  await connecter(page, 'agent');
  await page.goto('/#/categories/depenses');
  for (const name of ['N°', 'Libellé', 'Quantité', 'Unité', 'Sens', 'Montant (Ar)']) {
    await expect(page.locator('table.lines').getByRole('columnheader', { name })).toBeVisible();
  }
  await expect(page.locator('table.lines tbody tr').first().locator('td').first()).toHaveText('1');
});

test('A5 la date se choisit sur une rubrique', async ({ page }) => {
  await connecter(page, 'agent');
  await page.goto('/#/categories/vente-tsena');
  await expect(page.getByRole('button', { name: 'Ajouter une ligne' })).toBeVisible();
  // Un clic sur le texte, loin de l'icône, ouvre le calendrier.
  await page
    .getByRole('button', { name: /^Choisir la date/ })
    .click({ position: { x: 20, y: 20 } });
  await page.locator('.q-date__arrow button').first().click();
  const quinze = page.locator('.q-date__calendar-item--in button').filter({ hasText: /^15$/ });
  // Les deux mois coexistent le temps de l'animation.
  await expect(quinze).toHaveCount(1);
  await quinze.click();
  await expect(page.locator('.q-date')).toHaveCount(0);
  await expect(page).toHaveURL(/date=\d{4}-\d{2}-15$/);
  await expect(page.getByLabel('Libellé', { exact: true })).toHaveCount(0);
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

test('A12 l’œil montre puis masque le mot de passe', async ({ page }) => {
  await page.goto('/#/login');
  const champ = page.getByLabel('Mot de passe');
  await champ.fill('secret');
  await expect(champ).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: 'Afficher la saisie' }).click();
  await expect(champ).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Masquer la saisie' }).click();
  await expect(champ).toHaveAttribute('type', 'password');
});

test('A13 le menu replié garde ses icônes et ses liens', async ({ page }) => {
  await connecter(page, 'agent');
  const lien = page.getByRole('link', { name: 'Dépenses' }).first();
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Déplier le menu' })).toBeVisible();
  await expect.poll(async () => (await page.locator('.q-drawer').boundingBox())?.width).toBe(72);
  await lien.click();
  await expect(page).toHaveURL(/categories\/depenses/);
});
