---
title: Carte des fonctionnalités
when: avant de coder, pour éviter un doublon
tags: [carte, fonctionnalités, routes, pages, état]
covers: [backend/src/domains/*/*-controller.ts, frontend/src/pages/**, frontend/src/router/**]
reviewed: 2026-12-31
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
  journal --> assistant["🟡 Assistant IA : outils et fenêtre"]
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
  api["✅ Lister, créer, désactiver, redonner un mot de passe"] --> ecran["✅ Écran Utilisateurs"]
  amorce["✅ Premier compte développeur (script)"] --> api
```

- `frontend/src/pages/admin/user/UsersPage.vue`
- `backend/src/domains/user/user-controller.ts`, `backend/src/scripts/create-developer.ts`

## Assistant

```mermaid
graph LR
  outils["✅ 11 outils en lecture seule, dont estimation (jour ou période), quantités et modifications (admin), jeton 5 min"] --> discussion["✅ Point de discussion, 20 par minute"]
  discussion --> n8n["🟡 n8n branché sur Claude, réponses à vérifier"]
  discussion --> fenetre["✅ Fenêtre de discussion, réponses mises en forme, volet à droite, questions toutes prêtes, copier, réessayer, sources"]
  fenetre --> cartes["✅ Cartes par type, point du soir toujours complet, questions proposées"]
  discussion --> conversations["✅ Conversations gardées : liste, recherche, renommer, supprimer"]
  fenetre --> chiffres["✅ Cartes de totaux, barres, tableau triable, CSV, largeur réglable, impression"]
  fenetre --> saisie["✅ Arrêter une question, dictée"]
  n8n --> mesure["⬜ Mesure des 98 %"]
```

- `frontend/src/components/assistant/AssistantWidget.vue`, `backend/src/domains/assistant/chat-controller.ts`
- `backend/src/domains/assistant/tools-controller.ts`, `backend/src/domains/assistant/tool-token-guard.ts`

## Tableau de bord, historique et rapports

```mermaid
graph LR
  tableau["✅ Tableau de bord temps réel"] --> cahier["✅ Solde du jour, cahier par rubrique, courbe 7, 30, 90 jours"]
  calendrier["✅ Calendrier"] --> historique["✅ Historique, comparaison 2 à 5"]
  historique --> recap["✅ Récapitulation par rubrique ou mois"]
  recap --> export["✅ CSV, impression, PDF du navigateur"]
  historique --> trace["✅ Lignes modifiées ou supprimées"]
```

- `frontend/src/pages/shared/dashboard/DashboardPage.vue`
- `frontend/src/pages/shared/history/CalendarPage.vue`
- `frontend/src/pages/shared/history/HistoryPage.vue`
- `frontend/src/pages/shared/history/RecapPage.vue`
- `frontend/src/pages/shared/history/ChangesPage.vue` (qui a modifié quoi ; admin et développeur)
- `backend/src/domains/report/report-controller.ts`

## Menu
Le menu donne le tableau de bord, la journée, « Historique » (quatre onglets), « Utilisateurs » (admin et développeur), puis les rubriques avec leur nombre de lignes. La date se choisit dans la barre du haut.

## Autres pages
- `frontend/src/pages/ErrorNotFound.vue` (adresse inconnue)

## Notions et source de vérité

| Notion | Source de vérité | Remarque |
|---|---|---|
| État d'une journée | serveur (`backend/src/domains/journal/entities/journal-entity.ts`) | le front ne fait que masquer les boutons |
| Date du jour | horloge du serveur | |
| Totaux de la journée | serveur | |
| Total d'une rubrique | serveur (`categoryTotals`) | entrées − sorties, mis en forme par `frontend/src/utils/totals.ts` ; le nombre de lignes est compté par le front |
| Sens d'une ligne | serveur (`defaultDirection` de la rubrique) | imposé, ou au choix si `null` |
| Rubriques | table `Category`, remplie par `backend/prisma/seed.ts` | lue par le front via `backend/src/domains/category/category-controller.ts` |
| Droits | serveur | |

## Règles de cohérence
- Aucun échec muet : ✅ messages à l'écran.
- Rien n'est supprimé sans confirmation : ✅.
- Le serveur fait foi : ✅.
- Aucun prix unitaire dans l'application.

## Avertissements de `carte:check` justifiés
Les routes `/assistant/tools/*` sont appelées par n8n, pas par le front.

## Bugs connus
| Id | Gravité | Description |
|---|---|---|
| B5 | mineur | Sans session, le navigateur affiche une erreur 401 dans la console à l'ouverture. |

## Décisions ouvertes
Règles de calcul (README, « Questions ouvertes ») et [questions de stabilisation](questions.md).

## Voir aussi
- [Architecture](architecture.md)
- [Questions](questions.md)
