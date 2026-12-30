---
title: Plan A, application (hors assistant)
when: pour construire les écrans et fonctions restants
tags: [plan, tableau de bord, historique, calendrier, export, utilisateurs, identité]
covers: []
reviewed: 2026-12-30
---

# Plan A : l'application, hors assistant

> Pour l'exécutant : superpowers:executing-plans ou subagent-driven-development, tâche par tâche.

**But :** toutes les fonctionnalités du [README](../../README.md) et du [design](../DESIGN.md) hors assistant, avec l'identité « Le tampon ».
**Dépend de :** [plan 0](0-socle-commun.md). Modèle visuel : [maquette](../mockup/index.html), [identité](../brand.md).
**Déjà fait :** connexion, comptes, journée, rubriques, saisie, validation, verrouillage, temps réel.
**État :** A1 à A7 et A11 construites, non commitées ; A8 à A10 attendent un accord.

Chaque tâche : test qui échoue, code, tests verts, `carte:check`, carte et doc à jour, commit (avec accord).

## A1 : identité « Le tampon »
**Fichiers :** `frontend/src/css/{quasar.variables.scss, app.scss}`, `frontend/src/assets/fonts/`, `frontend/src/components/{BrandLogo.vue, StatusStamp.vue}`, `layouts/*`, `public/icons/`
- `$primary #1E3A8A`, `$dark #132457`, `$accent #A16207`, `$positive #166534`, `$negative #B91C1C`.
- Barlow Condensed et IBM Plex Sans en fichiers locaux (aucune dépendance, aucun appel à Google).
- `StatusStamp` prop `status: JournalStatus` ; menu avec les 10 rubriques, repliable.
- Test : aucune requête vers un autre domaine ; les parcours P1 à P13 passent ; contraste 4,5:1.

## A2 : totaux par rubrique côté serveur
**Fichiers :** `domains/journal/entities/journal-entity.ts`, `types/journal.ts`, `JournalPage.vue`
- `Journal.categoryTotals: Record<string, Totals>`. Supprime l'écart noté dans la carte.
- Test : la somme des rubriques égale les totaux de la journée.

## A3 : tableau de bord en temps réel
**Fichiers :** `domains/report/{report-controller.ts, use-case/get-dashboard.ts}`, `services/report.ts`, `pages/shared/dashboard/*`
- `GET /api/reports/dashboard?from&to` → `{ totals, previousTotals, venteTsena: { total, previous }, series: DayRow[], lastIncome: OperationRow[], lastExpense: OperationRow[] }` (6 lignes au plus).
- Périodes : aujourd'hui, 7, 30, 90 jours, dates choisies. Courbe en SVG, sans dépendance.
- Variation absente si la période précédente vaut 0 ; hausse des dépenses en rouge.
- Temps réel par `watchJournals` ; bouton « Nouvelle opération » (réutilise `OperationForm` avec choix de rubrique).
- Parcours : une saisie dans un second navigateur met à jour les cartes sans recharger.

## A4 : calendrier et historique
**Fichiers :** `domains/report/use-case/{list-days,compare-days}.ts`, `pages/shared/history/*`
- `GET /api/reports/days?from&to` → `DayRow[]`.
- Calendrier : brouillon, validée, non validée ; clic vers la journée ; création proposée pour aujourd'hui seulement.
- Historique : liste par date, comparaison de 2 à 5 journées.
- `GET /api/reports/compare?dates=a,b` → `{ days: { date, totals: Totals, categoryTotals: Record<string, Totals> }[] }` ; moins de 2 ou plus de 5 dates : refus.
- Tests : changement de mois ; développeur en lecture seule.

## A5 : filtre par date et saisie rapide
**Fichiers :** `CategoryPage.vue`, `useCategoryPage.ts`, `OperationForm.vue`
- Sélecteur de date sur les rubriques ; `Entrée` enregistre et rouvre la ligne ; bouton rond `+` sur téléphone.

## A6 : impression et exports
**Fichiers :** `pages/shared/journal/components/ExportActions.vue`, `utils/csv.ts`, styles d'impression
- Imprimer le livre du jour ; PDF par l'impression du navigateur ; export tableur en CSV (`;`, BOM UTF-8).
- Test : une cellule commençant par `= + - @` est neutralisée ; accents conservés.

## A7 : écran des utilisateurs
**Fichiers :** `pages/admin/user/*`, `services/user.ts`
- Lister, créer (mot de passe provisoire affiché une fois), désactiver, réactiver. L'API existe.
- Test : un admin ne crée pas d'admin ; un agent n'accède pas à la page.

## A11 : récapitulation générale et export d'une période
**Fichiers :** `domains/report/use-case/get-summary.ts`, `pages/shared/history/RecapPage.vue`, `utils/csv.ts`
- `GET /api/reports/summary?from&to&groupBy=category|month` → `{ rows: ({ key } & Totals)[], totals }`.
- Récapitulation par rubrique sur une période, imprimable ; export CSV de toutes les opérations de la période (400 jours au plus).
- Tests : la somme des lignes égale le total ; une période vide donne des zéros.

## Soumis à ton accord (non commencés sans lui)
- **A8 : réinitialiser un mot de passe** ([question Q7](../questions.md)) : `POST /api/users/:id/password-reset`, ferme les sessions.
- **A9 : traçabilité** (Q8) : table `OperationHistory` (ancienne valeur, auteur, date). Changement de schéma.
- **A10 : mise en ligne** : HTTPS, `COOKIE_SECURE`, sauvegarde quotidienne de la base avec essai de restauration, contrôle d'`Origin`. Hébergeur à choisir.

## Décisions qui bloquent des résultats justes
Règles de calcul (« Vente gros », « Non livré », Mvola, Transfer, « Vola autre » ; « Vola dispo » est réglée, voir [design](../DESIGN.md)). On construit avec les valeurs par défaut, affichées comme provisoires.

## Hors plan
Application mobile (« ensuite », README).

## Voir aussi
- [Plan 0](0-socle-commun.md)
- [Plan B](b-assistant.md)
