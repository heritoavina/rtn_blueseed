import { execSync } from 'node:child_process';
import { expect, test as base, type Page } from '@playwright/test';

const MOT_DE_PASSE = 'test-rtn-2026';

// Toute erreur de script fait échouer le parcours. Les réponses 4xx attendues ne comptent pas.
const test = base.extend<{ sansErreur: void }>({
  sansErreur: [
    async ({ page }, use) => {
      const erreurs: string[] = [];
      page.on('pageerror', (e) => erreurs.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) {
          erreurs.push(m.text());
        }
      });
      page.on('response', (r) => {
        // Le 502 de P12 sur le flux temps réel est provoqué par le test.
        const provoque = r.status() === 502 && r.url().endsWith('/api/events');
        if (r.status() >= 500 && !provoque) erreurs.push(`${r.status()} ${r.url()}`);
      });
      await use();
      expect(erreurs).toEqual([]);
    },
    { auto: true },
  ],
});

test.beforeEach(() => {
  execSync('npm run db:test:reset', { cwd: '../backend', stdio: 'pipe' });
});

async function connecter(page: Page, identifiant: string, motDePasse = MOT_DE_PASSE) {
  await page.goto('/#/login');
  await page.getByLabel('Identifiant').fill(identifiant);
  await page.getByLabel('Mot de passe').fill(motDePasse);
  await page.getByRole('button', { name: 'Se connecter' }).click();
}

async function ouvrirVentes(page: Page) {
  await connecter(page, 'agent');
  await expect(page.getByLabel('Se déconnecter')).toBeVisible();
  await page.goto('/#/journal');
  await page.getByRole('button', { name: 'Nouvelle journée' }).click();
  await page.goto('/#/categories/vente-tsena');
}

async function saisir(page: Page, libelle: string, montant: string) {
  await page.getByLabel('Libellé').fill(libelle);
  await page.getByLabel('Montant (Ar)').fill(montant);
  await page.getByLabel('Montant (Ar)').press('Enter');
}

const lignes = (page: Page) => page.locator('.q-list--bordered .q-item');

test('P1 connexion, rechargement, déconnexion', async ({ page }) => {
  await connecter(page, 'agent', 'faux-mot-de-passe');
  await expect(page.getByRole('alert')).toContainText('incorrect');
  await connecter(page, 'agent');
  await expect(page.getByLabel('Se déconnecter')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Se déconnecter')).toBeVisible();
  await page.getByLabel('Se déconnecter').click();
  await expect(page).toHaveURL(/login/);
  await page.goto('/#/journal');
  await expect(page).toHaveURL(/login/);
});

test('P2 saisir, modifier, supprimer, conserver après rechargement', async ({ page }) => {
  await ouvrirVentes(page);
  await saisir(page, 'Riz', '450000');
  await expect(lignes(page)).toContainText(['Riz']);
  await saisir(page, 'Huile', '250000');
  await expect(lignes(page)).toHaveCount(2);
  await page.getByLabel('Modifier Riz').click();
  await saisir(page, 'Riz blanc', '500000');
  await page.reload();
  await expect(lignes(page)).toContainText(['Riz blanc', 'Huile']);
  await expect(page.getByText(/^Total :/)).toContainText(/750\s000/);
  await page.getByLabel('Supprimer Huile').click();
  await page.getByRole('button', { name: 'Supprimer', exact: true }).click();
  await expect(lignes(page)).toHaveCount(1);
});

test('P3 valider rend la journée non modifiable', async ({ page }) => {
  await ouvrirVentes(page);
  await saisir(page, 'Riz', '1000');
  await expect(lignes(page)).toContainText(['Riz']);
  await page.goto('/#/journal');
  await page.getByRole('button', { name: 'Valider la journée' }).click();
  await expect(page.getByRole('dialog')).toContainText('irréversible');
  await page.getByRole('button', { name: 'Valider définitivement' }).click();
  await expect(page.getByText('Validée', { exact: true })).toBeVisible();
  await page.goto('/#/categories/vente-tsena');
  await expect(lignes(page)).toContainText(['Riz']);
  await expect(page.getByLabel('Libellé')).toHaveCount(0);
  await expect(page.getByLabel('Supprimer Riz')).toHaveCount(0);
});

test('P4 un autre écran voit la saisie en temps réel', async ({ page, browser }) => {
  await ouvrirVentes(page);
  const autre = await (await browser.newContext()).newPage();
  await connecter(autre, 'admin');
  await expect(autre.getByLabel('Se déconnecter')).toBeVisible();
  await autre.goto('/#/categories/vente-tsena');
  await expect(autre.getByLabel('Libellé')).toBeVisible();
  await saisir(page, 'Riz', '1000');
  await expect(lignes(autre)).toContainText(['Riz']);
  await autre.context().close();
});

test('P5 droits : agent et développeur', async ({ page }) => {
  await connecter(page, 'agent');
  await expect(page.getByLabel('Se déconnecter')).toBeVisible();
  await expect(page.getByText('Utilisateurs')).toHaveCount(0);
  await page.goto('/#/admin/users');
  await expect(page).not.toHaveURL(/admin/);
  await page.getByLabel('Se déconnecter').click();
  await connecter(page, 'dev');
  await expect(page.getByText('Utilisateurs')).toBeVisible();
  await page.goto('/#/journal');
  await expect(page.getByText('Aucune journée')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Nouvelle journée' })).toHaveCount(0);
});

test('P6 un montant tapé avec des espaces est accepté', async ({ page }) => {
  await ouvrirVentes(page);
  await saisir(page, 'Riz', '450 000');
  await expect(page.getByText(/^Total :/)).toContainText(/450\s000/);
});

test('P7 un double clic n’enregistre qu’une ligne', async ({ page }) => {
  await ouvrirVentes(page);
  await page.route('**/operations', async (route) => {
    await new Promise((r) => setTimeout(r, 1000));
    await route.continue();
  });
  await page.getByLabel('Libellé').fill('Riz');
  await page.getByLabel('Montant (Ar)').fill('1000');
  await page.getByRole('button', { name: 'Ajouter' }).dblclick();
  await expect(lignes(page)).toContainText(['Riz']);
  await page.waitForTimeout(3000);
  await expect(lignes(page)).toHaveCount(1);
});

test('P8 supprimer la ligne en cours de modification', async ({ page }) => {
  await ouvrirVentes(page);
  await saisir(page, 'Riz', '1000');
  await page.getByLabel('Modifier Riz').click();
  await page.getByLabel('Supprimer Riz').click();
  await page.getByRole('button', { name: 'Supprimer', exact: true }).click();
  await expect(page.getByText('Aucune ligne.')).toBeVisible();
  await saisir(page, 'Sucre', '2000');
  await expect(lignes(page)).toContainText(['Sucre']);
});

test('P9 une session perdue renvoie à la connexion', async ({ page }) => {
  await ouvrirVentes(page);
  await expect(page.getByLabel('Libellé')).toBeVisible();
  await page.context().clearCookies();
  await saisir(page, 'Riz', '1000');
  await expect(page).toHaveURL(/login/);
});

test('P10 un changement pendant l’ouverture de la page n’est pas perdu', async ({
  page,
  browser,
}) => {
  await connecter(page, 'agent');
  await expect(page.getByLabel('Se déconnecter')).toBeVisible();
  await page.route('**/api/events', async (route) => {
    await new Promise((r) => setTimeout(r, 8000));
    await route.continue();
  });
  await page.goto('/#/categories/vente-tsena');
  await expect(page.getByText('pas encore créée')).toBeVisible();

  const autre = await (await browser.newContext()).newPage();
  await connecter(autre, 'admin');
  await expect(autre.getByLabel('Se déconnecter')).toBeVisible();
  await autre.goto('/#/journal');
  await autre.getByRole('button', { name: 'Nouvelle journée' }).click();
  await expect(autre.getByRole('button', { name: 'Valider la journée' })).toBeVisible();

  await expect(page.getByLabel('Libellé')).toBeVisible();
  await autre.context().close();
});

test('P11 les rubriques d’une date passée montrent les lignes de cette date', async ({ page }) => {
  // Une journée passée ne peut pas être créée par l'API : réponse simulée.
  await page.route('**/api/journals/2020-01-01', (route) =>
    route.fulfill({
      json: {
        today: '2030-01-01',
        journal: {
          date: '2020-01-01',
          status: 'locked',
          operations: [
            {
              id: 1,
              categoryId: 'vente-tsena',
              label: 'Ancienne vente',
              amount: 500,
              direction: 'in',
              note: '',
            },
          ],
          totals: { income: 500, expense: 0, balance: 500 },
        },
      },
    }),
  );
  await connecter(page, 'agent');
  await expect(page.getByLabel('Se déconnecter')).toBeVisible();
  await page.goto('/#/journal/2020-01-01');
  await page.getByRole('link', { name: /Vente Tsena 1 ligne/ }).click();
  await expect(page.getByText('Ancienne vente')).toBeVisible();
  await expect(page.getByText('01/01/2020')).toBeVisible();
  await expect(page.getByLabel('Libellé')).toHaveCount(0);
});

test('P12 le temps réel reprend après un redémarrage du serveur', async ({ page, browser }) => {
  await ouvrirVentes(page);
  let coupures = 1;
  await page.route('**/api/events', (route) =>
    coupures-- > 0 ? route.fulfill({ status: 502 }) : route.continue(),
  );
  await page.reload();
  await expect(page.getByLabel('Libellé')).toBeVisible();

  const autre = await (await browser.newContext()).newPage();
  await connecter(autre, 'admin');
  await expect(autre.getByLabel('Se déconnecter')).toBeVisible();
  await autre.goto('/#/categories/vente-tsena');
  await saisir(autre, 'Après coupure', '1000');
  await expect(lignes(page)).toContainText(['Après coupure']);
  await autre.context().close();
});

test('P13 une réponse en retard n’efface pas une saisie récente', async ({ page, browser }) => {
  await ouvrirVentes(page);
  await saisir(page, 'Riz', '1000');
  await expect(lignes(page)).toContainText(['Riz']);

  // La prochaine lecture est prise tout de suite mais livrée 6 s plus tard.
  let retenue = false;
  await page.route('**/api/journals/today', async (route) => {
    if (retenue) return route.continue();
    retenue = true;
    const response = await route.fetch();
    await new Promise((r) => setTimeout(r, 6000));
    await route.fulfill({ response });
  });
  const autre = await (await browser.newContext()).newPage();
  await connecter(autre, 'admin');
  await expect(autre.getByLabel('Se déconnecter')).toBeVisible();
  await autre.goto('/#/categories/vente-tsena');
  await saisir(autre, 'Huile', '2000');
  await expect.poll(() => retenue).toBe(true);
  await saisir(page, 'Sucre', '3000');
  await page.waitForTimeout(9000);
  await expect(lignes(page)).toHaveCount(3);
  await autre.context().close();
});

test('P14 ouvrir l’assistant, demander, réduire, rouvrir', async ({ page }) => {
  await connecter(page, 'agent');
  await page.getByLabel('Ouvrir l’assistant').click();
  await page.getByLabel('Votre question').fill('<b>Bonjour</b>');
  await page.getByLabel('Votre question').press('Enter');
  const fenetre = page.getByRole('dialog', { name: 'Assistant' });
  await expect(fenetre).toContainText('Réponse simulée');
  await expect(fenetre).toContainText('<b>Bonjour</b>');
  await page.getByLabel('Réduire l’assistant').click();
  await page.getByRole('link', { name: 'Calendrier' }).click();
  await page.getByLabel('Ouvrir l’assistant').click();
  await expect(fenetre).toContainText('Réponse simulée');
  await page.setViewportSize({ width: 375, height: 700 });
  expect((await fenetre.boundingBox())!.width).toBe(375);
});

test('P15 la réponse est mise en forme et la fenêtre s’agrandit à droite', async ({ page }) => {
  const answer =
    'Solde : **489 800 Ar**\n\n| Libellé | Montant |\n|---|---|\n| Vente | 207 300 |\n\n![x](http://e.test/a.png) <img src=x> [lien](http://e.test)';
  await page.route('**/api/assistant/**', (route) =>
    route.fulfill({ json: { answer, sources: [] } }),
  );
  await connecter(page, 'agent');
  await page.getByLabel('Ouvrir l’assistant').click();
  await page.getByLabel('Votre question').fill('Bilan');
  await page.getByLabel('Votre question').press('Enter');
  const fenetre = page.getByRole('dialog', { name: 'Assistant' });
  await expect(fenetre.locator('strong')).toHaveText('489 800 Ar');
  await expect(fenetre.getByRole('cell', { name: '207 300' })).toBeVisible();
  await expect(fenetre.locator('img, a')).toHaveCount(0);
  await page.getByLabel('Agrandir l’assistant').click();
  const ecran = page.viewportSize()!;
  const boite = (await fenetre.boundingBox())!;
  expect([boite.y, boite.height, boite.x + boite.width]).toEqual([0, ecran.height, ecran.width]);
  expect(boite.width).toBeGreaterThan(500);
  await page.getByLabel('Rétrécir l’assistant').click();
  expect((await fenetre.boundingBox())!.width).toBe(360);
});
