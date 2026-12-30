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
  auth --> comptes["🟡 Comptes<br/>API seule"]
  journal --> historique["⬜ Historique<br/>/calendar, /history"]
  journal --> tableau["⬜ Tableau de bord<br/>/"]
  journal --> assistant["🟡 Assistant IA : outils et fenêtre, réponses simulées"]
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
  creer["✅ Créer la journée"] --> saisir["✅ Ajouter, modifier, supprimer"]
  saisir --> totaux["🟡 Totaux : règles à confirmer"]
  saisir --> direct["✅ Temps réel (SSE)"]
  saisir --> valider["✅ Valider, irréversible"]
  valider --> lecture["✅ Lecture seule"]
  creer --> verrou["✅ Verrouillage à minuit (Madagascar)"]
  saisir --> export["⬜ PDF, Excel, impression"]
```

- `frontend/src/pages/shared/journal/JournalPage.vue`
- `frontend/src/pages/shared/journal/CategoryPage.vue`
- `backend/src/domains/journal/journal-controller.ts`, `backend/src/domains/journal/entities/journal-entity.ts`
- `backend/src/domains/journal/journal-events-controller.ts`

## Comptes

```mermaid
graph LR
  api["✅ Lister, créer, désactiver (API)"] --> ecran["⬜ Écran Utilisateurs"]
  amorce["✅ Premier compte développeur (script)"] --> api
```

- `frontend/src/pages/admin/user/UsersPage.vue` (vide)
- `backend/src/domains/user/user-controller.ts`, `backend/src/scripts/create-developer.ts`

## Assistant

```mermaid
graph LR
  outils["✅ 9 outils en lecture seule, dont l’estimation d’une journée, jeton 5 min"] --> discussion["✅ Point de discussion, 20 par minute"]
  discussion --> n8n["🟡 n8n branché, clé du modèle à saisir"]
  discussion --> fenetre["✅ Fenêtre de discussion, réponses mises en forme, volet à droite"]
  n8n --> mesure["⬜ Mesure des 98 %"]
```

- `frontend/src/components/assistant/AssistantWidget.vue`, `backend/src/domains/assistant/chat-controller.ts`
- `backend/src/domains/assistant/tools-controller.ts`, `backend/src/domains/assistant/tool-token-guard.ts`

## Pages pas encore construites
- `frontend/src/pages/shared/dashboard/DashboardPage.vue`
- `frontend/src/pages/shared/history/CalendarPage.vue`
- `frontend/src/pages/shared/history/HistoryPage.vue`
- `frontend/src/pages/ErrorNotFound.vue` (adresse inconnue)

## Notions et source de vérité

| Notion | Source de vérité | Remarque |
|---|---|---|
| État d'une journée | serveur (`backend/src/domains/journal/entities/journal-entity.ts`) | le front ne fait que masquer les boutons |
| Date du jour | horloge du serveur | |
| Totaux de la journée | serveur | |
| Total d'une rubrique, nombre de lignes | **front** | écart : devrait venir du serveur |
| Rubriques | table `Category`, remplie par `backend/prisma/seed.ts` | lue par le front via `backend/src/domains/category/category-controller.ts` |
| Droits | serveur | |

## Règles de cohérence
- Aucun échec muet : ✅ messages à l'écran.
- Rien n'est supprimé sans confirmation : ✅.
- Le serveur fait foi : ✅, sauf le total par rubrique, calculé par le front.
- Aucun prix dans l'application.

## Avertissements de `carte:check` justifiés
Les routes `/assistant/tools/*` sont appelées par n8n, pas par le front.
Les trois routes `/users` ne sont pas utilisées : l'écran Utilisateurs n'est pas construit.

## Bugs connus
| Id | Gravité | Description |
|---|---|---|
| B5 | mineur | Sans session, le navigateur affiche une erreur 401 dans la console à l'ouverture. |

## Décisions ouvertes
Règles de calcul (README, « Questions ouvertes ») et [questions de stabilisation](questions.md).

## Voir aussi
- [Architecture](architecture.md)
- [Questions](questions.md)
