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
  await page.goto('/login');
  await page.getByLabel('Identifiant').fill(identifiant);
  await page.getByLabel('Mot de passe').fill(motDePasse);
  await page.getByRole('button', { name: 'Se connecter' }).click();
}

async function deconnecter(page: Page) {
  await page.getByRole('button', { name: /^Mon compte/ }).click();
  await page.getByText('Déconnexion').click();
  // Annuler garde la session ; confirmer la ferme.
  await page.getByRole('dialog').getByRole('button', { name: 'Annuler' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page).not.toHaveURL(/login/);
  await page.getByRole('button', { name: /^Mon compte/ }).click();
  await page.getByText('Déconnexion').click();
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
}

async function ouvrirVentes(page: Page) {
  await connecter(page, 'agent');
  await expect(page.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await page.goto('/journal');
  await page.getByRole('button', { name: 'Nouvelle journée' }).click();
  await page.goto('/categories/vente-tsena');
}

const ajouter = (page: Page) => page.getByRole('button', { name: 'Ajouter une ligne' });
const nouvelle = (page: Page) => page.locator('table.lines tbody tr:not([data-id])').last();

async function saisir(page: Page, libelle: string, montant: string) {
  // Après une saisie, la touche Entrée a déjà ouvert la ligne suivante.
  await expect(ajouter(page)).toBeVisible();
  if (!(await nouvelle(page).count())) await ajouter(page).click();
  await nouvelle(page).getByLabel('Libellé').fill(libelle);
  await nouvelle(page).getByLabel('Montant').fill(montant);
  await nouvelle(page).getByLabel('Montant').press('Enter');
}

/** Lignes enregistrées : celles que le serveur connaît. */
const lignes = (page: Page) => page.locator('table.lines tbody tr[data-id]');
const libelles = (page: Page) =>
  expect.poll(() =>
    lignes(page)
      .getByLabel('Libellé')
      .evaluateAll((cases) => cases.map((c) => (c as HTMLInputElement).value)),
  );

test('P1 connexion, rechargement, déconnexion', async ({ page }) => {
  await connecter(page, 'agent', 'faux-mot-de-passe');
  await expect(page.getByRole('alert')).toContainText('incorrect');
  await connecter(page, 'agent');
  await expect(page.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await deconnecter(page);
  await expect(page).toHaveURL(/login/);
  await page.goto('/journal');
  await expect(page).toHaveURL(/login/);
});

test('P2 saisir, modifier, supprimer, conserver après rechargement', async ({ page }) => {
  await ouvrirVentes(page);
  await saisir(page, 'Riz', '450000');
  await libelles(page).toEqual(['Riz']);
  await saisir(page, 'Huile', '250000');
  await expect(lignes(page)).toHaveCount(2);
  const riz = lignes(page).first();
  await riz.getByLabel('Libellé').fill('Riz blanc');
  await riz.getByLabel('Montant').fill('500000');
  await riz.getByLabel('Montant').press('Enter');
  await expect(page.getByText(/^Total :/)).toContainText(/750\s000/);
  await page.reload();
  await libelles(page).toEqual(['Riz blanc', 'Huile']);
  await expect(page.getByText(/^Total :/)).toContainText(/750\s000/);
  await page.getByLabel('Supprimer Huile').click();
  await page.getByRole('button', { name: 'Supprimer', exact: true }).click();
  await expect(lignes(page)).toHaveCount(1);
});

test('P3 valider rend la journée non modifiable', async ({ page }) => {
  await ouvrirVentes(page);
  await saisir(page, 'Riz', '1000');
  await libelles(page).toEqual(['Riz']);
  await page.goto('/journal');
  await page.getByRole('button', { name: 'Valider la journée' }).click();
  await expect(page.getByRole('dialog')).toContainText('irréversible');
  await page.getByRole('button', { name: 'Valider définitivement' }).click();
  await expect(page.getByText('Validée', { exact: true })).toBeVisible();
  await page.goto('/categories/vente-tsena');
  await expect(page.getByRole('cell', { name: 'Riz', exact: true })).toBeVisible();
  await expect(page.getByLabel('Libellé', { exact: true })).toHaveCount(0);
  await expect(page.getByLabel('Supprimer Riz')).toHaveCount(0);
});

test('P4 un autre écran voit la saisie en temps réel', async ({ page, browser }) => {
  await ouvrirVentes(page);
  const autre = await (await browser.newContext()).newPage();
  await connecter(autre, 'admin');
  await expect(autre.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await autre.goto('/categories/vente-tsena');
  await expect(ajouter(autre)).toBeVisible();
  await saisir(page, 'Riz', '1000');
  await libelles(autre).toEqual(['Riz']);
  await autre.context().close();
});

test('P5 droits : agent et développeur', async ({ page }) => {
  await connecter(page, 'agent');
  await expect(page.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await expect(page.getByText('Utilisateurs')).toHaveCount(0);
  await page.goto('/admin/users');
  await expect(page).not.toHaveURL(/admin/);
  await deconnecter(page);
  await connecter(page, 'dev');
  await expect(page.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await page.goto('/admin/users');
  await expect(page.getByRole('heading', { name: 'Utilisateurs' })).toBeVisible();
  await page.goto('/journal');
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
  await ajouter(page).click();
  await nouvelle(page).getByLabel('Libellé').fill('Riz');
  const montant = nouvelle(page).getByLabel('Montant');
  await montant.fill('1000');
  await montant.press('Enter');
  // La ligne est encore en cours d'envoi : on la valide de nouveau, puis on la quitte.
  await page.locator('tbody tr:not([data-id])').first().getByLabel('Montant').press('Enter');
  await page.getByPlaceholder('Rechercher un libellé').click();
  await libelles(page).toEqual(['Riz']);
  await page.waitForTimeout(3000);
  await expect(lignes(page)).toHaveCount(1);
});

test('P8 supprimer la ligne en cours de modification', async ({ page }) => {
  await ouvrirVentes(page);
  await saisir(page, 'Riz', '1000');
  await lignes(page).first().getByLabel('Libellé').fill('Riz rouge');
  await page.getByLabel('Supprimer Riz rouge').click();
  await page.getByRole('button', { name: 'Supprimer', exact: true }).click();
  await expect(lignes(page)).toHaveCount(0);
  await saisir(page, 'Sucre', '2000');
  await libelles(page).toEqual(['Sucre']);
});

test('P9 une session perdue renvoie à la connexion', async ({ page }) => {
  await ouvrirVentes(page);
  await expect(ajouter(page)).toBeVisible();
  let chargements = 0;
  page.on('load', () => chargements++);
  await page.context().clearCookies();
  await saisir(page, 'Riz', '1000');
  await expect(page).toHaveURL(/login/);
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(chargements).toBe(1);
});

test('P10 un changement pendant l’ouverture de la page n’est pas perdu', async ({
  page,
  browser,
}) => {
  await connecter(page, 'agent');
  await expect(page.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await page.route('**/api/events', async (route) => {
    await new Promise((r) => setTimeout(r, 8000));
    await route.continue();
  });
  await page.goto('/categories/vente-tsena');
  await expect(page.locator('table.lines')).toBeVisible();
  await expect(page.getByText('Brouillon')).toHaveCount(0);

  const autre = await (await browser.newContext()).newPage();
  await connecter(autre, 'admin');
  await expect(autre.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await autre.goto('/journal');
  await autre.getByRole('button', { name: 'Nouvelle journée' }).click();
  await expect(autre.getByRole('button', { name: 'Valider la journée' })).toBeVisible();

  await expect(page.getByText('Brouillon')).toBeVisible();
  await expect(ajouter(page)).toBeVisible();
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
          categoryTotals: {
            'vente-tsena': { income: 500, expense: 0, neutral: 0, balance: 500, count: 1 },
          },
        },
      },
    }),
  );
  await connecter(page, 'agent');
  await expect(page.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await page.goto('/journal/2020-01-01');
  await page.getByRole('link', { name: /Vente Tsena\s*1/ }).click();
  await expect(page.getByText('Ancienne vente')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Choisir la date, 01/01/2020' })).toBeVisible();
  await expect(page.getByLabel('Libellé', { exact: true })).toHaveCount(0);
});

test('P12 le temps réel reprend après un redémarrage du serveur', async ({ page, browser }) => {
  await ouvrirVentes(page);
  let coupures = 1;
  await page.route('**/api/events', (route) =>
    coupures-- > 0 ? route.fulfill({ status: 502 }) : route.continue(),
  );
  await page.reload();
  await expect(ajouter(page)).toBeVisible();

  const autre = await (await browser.newContext()).newPage();
  await connecter(autre, 'admin');
  await expect(autre.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await autre.goto('/categories/vente-tsena');
  await saisir(autre, 'Après coupure', '1000');
  await libelles(page).toEqual(['Après coupure']);
  await autre.context().close();
});

test('P13 une réponse en retard n’efface pas une saisie récente', async ({ page, browser }) => {
  await ouvrirVentes(page);
  await saisir(page, 'Riz', '1000');
  await libelles(page).toEqual(['Riz']);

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
  await expect(autre.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await autre.goto('/categories/vente-tsena');
  await saisir(autre, 'Huile', '2000');
  await expect.poll(() => retenue).toBe(true);
  await saisir(page, 'Sucre', '3000');
  await page.waitForTimeout(9000);
  await expect(lignes(page)).toHaveCount(3);
  await autre.context().close();
});

test('P14 le tableau d’une rubrique est là avant la création de la journée', async ({ page }) => {
  await connecter(page, 'agent');
  await expect(page.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await page.goto('/categories/vente-tsena');
  await expect(page.locator('table.lines')).toBeVisible();
  // La première ligne crée la journée.
  await saisir(page, 'Riz', '1000');
  await libelles(page).toEqual(['Riz']);
  await expect(page.getByText('Brouillon')).toBeVisible();
});

test('P15 un développeur voit le tableau sans pouvoir saisir', async ({ page }) => {
  await connecter(page, 'dev');
  await expect(page.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
  await page.goto('/categories/vente-tsena');
  await expect(page.locator('table.lines')).toBeVisible();
  await expect(ajouter(page)).toHaveCount(0);
});

test('P16 une sortie se soustrait du total, jamais l’inverse', async ({ page }) => {
  await ouvrirVentes(page);
  await page.goto('/categories/vola-autre');
  for (const [libelle, montant, sens] of [
    ['Riz', '1000', '+ Entrée'],
    ['Remboursement', '300', '− Sortie'],
  ] as const) {
    if (!(await nouvelle(page).count())) await ajouter(page).click();
    await nouvelle(page).getByLabel('Libellé').fill(libelle);
    await nouvelle(page).getByLabel('Montant').fill(montant);
    await nouvelle(page).getByRole('button', { name: /^Sens/ }).click();
    await page.getByRole('option', { name: sens }).click();
    await nouvelle(page).getByLabel('Montant').press('Enter');
  }
  await libelles(page).toEqual(['Riz', 'Remboursement']);
  await expect(page.getByText(/^Total/)).toHaveText(/700 Ar/);

  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Vola autre' }).locator('tfoot')).toHaveText(
    /\+700/,
  );
  // Le récapitulatif du cahier est la première carte.
  const carte = page.locator('.book section').first();
  await expect(carte).toContainText('Journée du');
  await expect(carte.getByRole('row', { name: /^Vola autre/ })).toContainText('+700');
  await expect(carte.getByRole('row', { name: /^Solde/ })).toContainText('700');
});

test('P17 l’état d’enregistrement d’une ligne est visible, avec quantité et unité', async ({
  page,
}) => {
  await ouvrirVentes(page);
  await ajouter(page).click();
  const ligne = nouvelle(page);
  await ligne.getByLabel('Libellé').fill('Ciment');
  await ligne.getByLabel('Quantité').fill('2,5');
  await ligne.getByLabel('Unité').fill('sac');
  await expect(page.getByRole('status')).toContainText('1 ligne(s) à enregistrer');

  // Montant oublié : rien n'est perdu en silence.
  await ligne.getByRole('button', { name: 'Enregistrer Ciment' }).click();
  await expect(page.getByRole('alert')).toContainText('Il manque : un montant entier');
  await page.getByRole('link', { name: 'Tableau de bord' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Annuler' }).click();
  await expect(page).toHaveURL(/vente-tsena/);

  await ligne.getByLabel('Montant').fill('90000');
  await ligne.getByRole('button', { name: 'Enregistrer Ciment' }).click();
  await libelles(page).toEqual(['Ciment']);
  await expect(page.getByRole('status')).toContainText('Toutes les lignes sont enregistrées');

  // Échap annule une retouche.
  await lignes(page).first().getByLabel('Libellé').fill('Erreur');
  await page.keyboard.press('Escape');
  await libelles(page).toEqual(['Ciment']);

  await page.reload();
  await expect(lignes(page).first().getByLabel('Quantité')).toHaveValue('2,5');
  await expect(lignes(page).first().getByLabel('Unité')).toHaveValue('sac');
  await page.goto('/categories/depenses');
  await expect(page.getByRole('columnheader', { name: 'Montant (Ar)' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Quantité' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Unité' })).toBeVisible();
});

test('P18 Entrée passe de l’identifiant au mot de passe, puis connecte', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Identifiant').fill('agent');
  await page.getByLabel('Identifiant').press('Enter');
  await expect(page.getByLabel('Mot de passe')).toBeFocused();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.keyboard.type(MOT_DE_PASSE);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: /^Mon compte/ })).toBeVisible();
});

test('P19 l’unité et le sens se choisissent dans une liste, à la souris ou au clavier', async ({
  page,
}) => {
  await ouvrirVentes(page);
  await ajouter(page).click();
  const ligne = nouvelle(page);
  // Vente Tsena : toujours une entrée, rien à choisir.
  await expect(ligne.getByText('+ Entrée')).toBeVisible();
  await expect(ligne.getByRole('button', { name: /^Sens/ })).toHaveCount(0);

  await ligne.getByLabel('Libellé').fill('Ciment');
  await ligne.getByLabel('Unité').click();
  await expect(page.getByRole('option')).toHaveCount(7);
  await page.getByRole('option', { name: 'carton' }).click();
  await expect(ligne.getByLabel('Unité')).toHaveValue('carton');
  await expect(page.getByRole('option')).toHaveCount(0);

  // Au clavier ; Échap ferme la liste sans effacer la ligne.
  await ligne.getByLabel('Unité').fill('p');
  await expect(page.getByRole('option')).toHaveText(['pièce', 'paquet']);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(ligne.getByLabel('Unité')).toHaveValue('paquet');
  await ligne.getByLabel('Unité').click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('option')).toHaveCount(0);
  await expect(ligne.getByLabel('Libellé')).toHaveValue('Ciment');
  // Une unité absente de la liste reste possible.
  await ligne.getByLabel('Unité').fill('brouette');
  await ligne.getByLabel('Montant').fill('5000');
  await ligne.getByLabel('Montant').press('Enter');
  await libelles(page).toEqual(['Ciment']);

  // Rubrique à choix : le sens est demandé avant d'enregistrer.
  await page.goto('/categories/arrivage');
  await ajouter(page).click();
  await ligne.getByLabel('Libellé').fill('Camion');
  await ligne.getByLabel('Montant').fill('7000');
  await ligne.getByLabel('Montant').press('Enter');
  await expect(page.getByRole('alert')).toContainText('Il manque : le sens');
  await ligne.getByRole('button', { name: /^Sens/ }).click();
  await expect(page.getByRole('option')).toHaveText(['+ Entrée', '− Sortie', 'Neutre']);
  await page.getByRole('option', { name: 'Neutre' }).click();
  await ligne.getByLabel('Montant').press('Enter');
  await libelles(page).toEqual(['Camion']);
  await expect(page.getByText(/^Total/)).toHaveText(/Total neutre : 7.000 Ar/);
});

test('P20 la carte du jour additionne toutes les rubriques, selon le sens choisi', async ({
  page,
}) => {
  await ouvrirVentes(page);
  await page.evaluate(async () => {
    const { date } = await (await fetch('/api/journals', { method: 'POST' })).json();
    for (const [categoryId, amount, direction] of [
      ['mvola', 500, 'in'],
      ['achat-tsena', 200, 'out'],
      ['vente-gros-livre', 1000, 'in'],
      ['arrivage', 900, 'neutral'],
    ]) {
      await fetch(`/api/journals/${date}/operations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categoryId, amount, direction, label: 'x', note: '' }),
      });
    }
  });
  await page.goto('/');
  const carte = page.getByRole('region', { name: 'Solde de la journée' });
  await expect(carte.locator('tbody tr')).toHaveCount(11);
  const ligne = (nom: RegExp) => carte.getByRole('row', { name: nom });
  // Une entrée Mvola s'ajoute, comme partout.
  await expect(ligne(/^Mvola/)).toContainText('+500');
  await expect(ligne(/^Achat/)).toContainText('−200');
  await expect(ligne(/^Arrivage/)).toContainText('900 non compté');
  await expect(ligne(/^Solde/)).toHaveText(/\+1.300/);
});

test('P21 du tableau de bord à la rubrique, puis au total de la journée, en gardant la date', async ({
  page,
}) => {
  await ouvrirVentes(page);
  await saisir(page, 'Riz', '1000');
  await libelles(page).toEqual(['Riz']);
  await page.goto('/');
  // Une ligne de la première carte, puis l'en-tête d'une carte.
  const carte = page.getByRole('region', { name: 'Solde de la journée' });
  await carte.getByRole('link', { name: 'Dépenses' }).click();
  await expect(page).toHaveURL(/categories\/depenses/);
  await saisir(page, 'Transport', '300');
  await libelles(page).toEqual(['Transport']);
  await page.getByRole('link', { name: 'Tableau de bord' }).click();
  await page
    .getByRole('region', { name: 'Vente Tsena' })
    .getByRole('link', { name: 'Vente Tsena' })
    .click();
  await expect(page).toHaveURL(/categories\/vente-tsena/);

  await page.getByRole('link', { name: 'Journée du jour' }).click();
  const total = (nom: RegExp) => page.locator('.rubrics').getByRole('row', { name: nom });
  await expect(total(/^Vente Tsena/)).toHaveText(/1\s*\+1.000\s*0\s*\+1.000/);
  await expect(total(/^Dépenses/)).toHaveText(/1\s*0\s*−300\s*−300/);
  await expect(page.locator('.rubrics tbody tr')).toHaveCount(11);

  // Une autre date reste choisie quand on ouvre une rubrique.
  await page.getByRole('button', { name: 'Jour précédent' }).click();
  await page.getByRole('link', { name: 'Tableau de bord' }).click();
  await expect(page).toHaveURL(/date=/);
  await page.getByRole('region', { name: 'Mvola' }).getByRole('link').click();
  await expect(page).toHaveURL(/categories\/mvola\?date=/);
});

test('P22 ouvrir l’assistant, demander, réduire, rouvrir', async ({ page }) => {
  await connecter(page, 'agent');
  await page.getByLabel('Ouvrir l’assistant').click();
  await page.getByLabel('Votre question').fill('<b>Bonjour</b>');
  await page.getByLabel('Votre question').press('Enter');
  const fenetre = page.getByRole('dialog', { name: 'Assistant' });
  await expect(fenetre).toContainText('Réponse simulée');
  await expect(fenetre).toContainText('<b>Bonjour</b>');
  await page.getByLabel('Réduire l’assistant').click();
  await page.getByRole('link', { name: 'Historique' }).click();
  await page.getByLabel('Ouvrir l’assistant').click();
  await expect(fenetre).toContainText('Réponse simulée');
  await page.setViewportSize({ width: 375, height: 700 });
  expect((await fenetre.boundingBox())!.width).toBe(375);
});

test('P23 la réponse est mise en forme et la fenêtre s’agrandit à droite', async ({ page }) => {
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

test('P24 questions toutes prêtes, réessai et source qui ouvre la journée', async ({ page }) => {
  let asked = 0;
  await page.route('**/api/assistant/**', (route) => {
    asked += 1;
    return route.fulfill({
      json: {
        answer: `Réponse ${asked}`,
        sources: [{ tool: 'day', period: '2026-12-29', count: 0 }],
      },
    });
  });
  await connecter(page, 'admin');
  await page.getByLabel('Ouvrir l’assistant').click();
  const fenetre = page.getByRole('dialog', { name: 'Assistant' });
  await fenetre.getByText('Point du soir').click();
  await expect(fenetre).toContainText('Réponse 1');
  await fenetre.getByLabel('Réessayer').click();
  await expect(fenetre).toContainText('Réponse 2');
  await expect(fenetre).not.toContainText('Réponse 1');
  await fenetre.getByRole('link', { name: 'journée du 29/12/2026' }).click();
  await expect(page).toHaveURL(/journal\/2026-12-29/);
});

test('P25 une conversation est gardée, renommée puis supprimée', async ({ page }) => {
  await connecter(page, 'admin');
  await page.getByLabel('Ouvrir l’assistant').click();
  const fenetre = page.getByRole('dialog', { name: 'Assistant' });
  await fenetre.getByLabel('Votre question').fill('Ventes du marché ?');
  await fenetre.getByLabel('Envoyer').click();
  await expect(fenetre).toContainText('Réponse simulée');

  // Après un rechargement, la conversation se retrouve dans la liste.
  await page.reload();
  await page.getByLabel('Ouvrir l’assistant').click();
  await fenetre.getByLabel('Mes conversations').click();
  await fenetre.getByText('Ventes du marché ?').click();
  await expect(fenetre).toContainText('Réponse simulée');
  await fenetre.getByLabel('Nouvelle conversation').click();
  await expect(fenetre).toContainText('Posez une question');

  await fenetre.getByLabel('Mes conversations').click();
  await fenetre.getByLabel('Renommer Ventes du marché ?').click();
  const saisie = page.getByRole('dialog').filter({ hasText: 'Renommer la conversation' });
  await saisie.getByRole('textbox').fill('Marché');
  await saisie.getByRole('button', { name: 'Renommer' }).click();
  await fenetre.getByLabel('Supprimer Marché').click();
  await page.getByRole('button', { name: 'Supprimer', exact: true }).click();
  await expect(fenetre).toContainText('Aucune conversation');
});

test('P26 les chiffres s’affichent, se trient, s’exportent et le volet s’élargit', async ({
  page,
}) => {
  const figures = (income: number) => ({ income, expense: 0, balance: income });
  await page.route('**/api/assistant/chat', (route) =>
    route.fulfill({
      json: {
        answer: 'Voici les totaux.',
        sources: [],
        data: [
          {
            title: 'Totaux',
            totals: figures(30),
            rows: [
              { label: 'Vente Tsena', ...figures(20) },
              { label: 'Mvola', ...figures(10) },
            ],
          },
        ],
      },
    }),
  );
  await connecter(page, 'admin');
  await page.getByLabel('Ouvrir l’assistant').click();
  const fenetre = page.getByRole('dialog', { name: 'Assistant' });
  await fenetre.getByText('Cette semaine').click();
  const bloc = fenetre.getByRole('region', { name: 'Totaux' });
  await expect(bloc.locator('tbody tr').first()).toContainText('Vente Tsena');
  await bloc.getByRole('button', { name: 'Libellé' }).click();
  await expect(bloc.locator('tbody tr').first()).toContainText('Mvola');

  const fichier = page.waitForEvent('download');
  await bloc.getByRole('button', { name: 'Exporter (CSV)' }).click();
  expect((await fichier).suggestedFilename()).toBe('assistant.csv');

  await fenetre.getByLabel('Agrandir l’assistant').click();
  const avant = (await fenetre.boundingBox())!.width;
  await fenetre.getByRole('separator', { name: 'Largeur du volet' }).press('ArrowLeft');
  await expect.poll(async () => (await fenetre.boundingBox())!.width).toBe(avant + 40);
});

test('P27 arrêter une question et la dicter', async ({ page }) => {
  await page.addInitScript(() => {
    class Dictee {
      onresult?: (event: unknown) => void;
      onend?: () => void;
      start() {
        this.onresult?.({ results: [[{ transcript: 'ventes du jour' }]] });
        this.onend?.();
      }
      stop() {}
    }
    Object.assign(window, { SpeechRecognition: Dictee });
  });
  // La réponse ne vient jamais : seul « Arrêter » rend la main.
  await page.route('**/api/assistant/chat', () => {});
  await connecter(page, 'admin');
  await page.getByLabel('Ouvrir l’assistant').click();
  const fenetre = page.getByRole('dialog', { name: 'Assistant' });
  await fenetre.getByLabel('Dicter la question').click();
  await expect(fenetre.getByLabel('Votre question')).toHaveValue('ventes du jour');
  await fenetre.getByLabel('Envoyer').click();
  await fenetre.getByRole('button', { name: 'Arrêter', exact: true }).click();
  await expect(fenetre.getByLabel('Votre question')).toHaveValue('ventes du jour');
  await expect(fenetre.getByRole('alert')).toBeHidden();
});

test('P30 le point du soir montre ses cartes et propose la suite', async ({ page }) => {
  await connecter(page, 'admin');
  await page.getByLabel('Ouvrir l’assistant').click();
  const fenetre = page.getByRole('dialog', { name: 'Assistant' });
  await fenetre.getByText('Point du soir').click();

  // Préparées par le serveur : présentes même quand l'assistant est simulé.
  await expect(fenetre.getByRole('region', { name: /^Journée du/ })).toBeVisible();
  await expect(fenetre.getByRole('region', { name: 'À vérifier' })).toBeVisible();

  await fenetre
    .getByRole('button', { name: 'Résumer la veille' })
    .or(fenetre.getByRole('button', { name: 'Et la semaine ?' }))
    .click();
  await expect(fenetre.getByText('Réponse simulée')).toHaveCount(2);

  // Après un rechargement, les cartes reviennent avec la conversation.
  await page.reload();
  await page.getByLabel('Ouvrir l’assistant').click();
  await fenetre.getByLabel('Mes conversations').click();
  await fenetre.getByText('Fais le point du soir').first().click();
  await expect(fenetre.getByRole('region', { name: 'À vérifier' }).first()).toBeVisible();
});
