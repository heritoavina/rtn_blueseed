---
title: Carte des fonctionnalités
when: avant de coder, pour éviter un doublon
tags: [carte, fonctionnalités, routes, pages, état]
covers: [backend/src/domains/*/*-controller.ts, frontend/src/pages/**, frontend/src/router/**]
reviewed: 2026-12-30
---

# Carte des fonctionnalités

État : voir les marques ✅ 🟡 ⬜ ci-dessous.

États : ✅ fait · 🟡 partiel · ⬜ prévu. Besoins : [README](../README.md), [design](DESIGN.md), [assistant](ASSISTANT_IA.md).

## Vue d'ensemble

```mermaid
graph LR
  auth["✅ Connexion<br/>/login"] --> journal["🟡 Journal<br/>/journal, /categories/:category"]
  auth --> comptes["✅ Comptes<br/>/admin/users"]
  journal --> historique["✅ Historique<br/>/calendar, /history"]
  journal --> tableau["✅ Tableau de bord<br/>/"]
  journal --> assistant["⬜ Assistant IA"]
```

## Authentification

```mermaid
graph LR
  connexion["✅ Connexion, blocage après 5 échecs"] --> session["✅ Session 12 h, cookie HttpOnly"]
  session --> mdp["✅ Mot de passe provisoire à changer"]
  session --> deconnexion["✅ Déconnexion"]
```

- `frontend/src/pages/auth/LoginPage.vue`
- `frontend/src/pages/auth/PasswordPage.vue`
- `backend/src/domains/auth/auth-controller.ts`, `backend/src/domains/auth/guards/session-guard.ts`

## Journal

```mermaid
graph LR
  creer["✅ Créer la journée"] --> saisir["✅ Saisie dans le tableau, quantité et unité, recherche"]
  saisir --> totaux["🟡 Totaux : règles à confirmer"]
  saisir --> direct["✅ Temps réel (SSE)"]
  saisir --> valider["✅ Valider, irréversible"]
  valider --> lecture["✅ Lecture seule"]
  creer --> verrou["✅ Verrouillage à minuit (Madagascar)"]
  saisir --> export["✅ CSV, impression, PDF du navigateur"]
```

- `frontend/src/pages/shared/journal/JournalPage.vue`
- `frontend/src/pages/shared/journal/CategoryPage.vue`
- `backend/src/domains/journal/journal-controller.ts`, `backend/src/domains/journal/entities/journal-entity.ts`
- `backend/src/domains/journal/journal-events-controller.ts`

## Comptes

```mermaid
graph LR
  api["✅ Lister, créer, désactiver"] --> ecran["✅ Écran Utilisateurs"]
  amorce["✅ Premier compte développeur (script)"] --> api
```

- `frontend/src/pages/admin/user/UsersPage.vue`
- `backend/src/domains/user/user-controller.ts`, `backend/src/scripts/create-developer.ts`

## Tableau de bord, historique et rapports

```mermaid
graph LR
  tableau["✅ Tableau de bord temps réel"] --> cahier["✅ Vola dispo, cahier par rubrique, courbe 7, 30, 90 jours"]
  calendrier["✅ Calendrier"] --> historique["✅ Historique, comparaison 2 à 5"]
  historique --> recap["✅ Récapitulation par rubrique ou mois"]
  recap --> export["✅ CSV, impression, PDF du navigateur"]
```

- `frontend/src/pages/shared/dashboard/DashboardPage.vue`
- `frontend/src/pages/shared/history/CalendarPage.vue`
- `frontend/src/pages/shared/history/HistoryPage.vue`
- `frontend/src/pages/shared/history/RecapPage.vue`
- `backend/src/domains/report/report-controller.ts`

## Menu
Le menu donne le tableau de bord, la journée et les rubriques, avec leur nombre de lignes. La date se choisit dans la barre du haut. Calendrier, historique, récapitulation et utilisateurs n'y sont plus (2026-12-30) : on les ouvre par leur adresse (`#/calendar`, `#/history`, `#/history/recap`, `#/admin/users`).

## Autres pages
- `frontend/src/pages/ErrorNotFound.vue` (adresse inconnue)

## Notions et source de vérité

| Notion | Source de vérité | Remarque |
|---|---|---|
| État d'une journée | serveur (`backend/src/domains/journal/entities/journal-entity.ts`) | le front ne fait que masquer les boutons |
| Date du jour | horloge du serveur | |
| Totaux de la journée | serveur | |
| Vola dispo | serveur (`backend/src/domains/journal/entities/cash-entity.ts`) | règle du cahier, distincte du solde entrées − sorties |
| Total d'une rubrique | serveur (`categoryTotals`) | entrées − sorties, mis en forme par `frontend/src/utils/totals.ts` ; le nombre de lignes est compté par le front |
| Sens d'une ligne | serveur (`defaultDirection` de la rubrique) | imposé, ou au choix si `null` |
| Rubriques | table `Category`, remplie par `backend/prisma/seed.ts` | lue par le front via `backend/src/domains/category/category-controller.ts` |
| Droits | serveur | |

## Règles de cohérence
- Aucun échec muet : ✅ messages à l'écran.
- Rien n'est supprimé sans confirmation : ✅.
- Le serveur fait foi : ✅.
- Aucun prix unitaire dans l'application.

## Bugs connus
| Id | Gravité | Description |
|---|---|---|
| B5 | mineur | Sans session, le navigateur affiche une erreur 401 dans la console à l'ouverture. |

## Décisions ouvertes
Règles de calcul (README, « Questions ouvertes ») et [questions de stabilisation](questions.md).

## Voir aussi
- [Architecture](architecture.md)
- [Questions](questions.md)
