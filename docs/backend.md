---
title: Backend
when: avant de toucher au serveur, à la base ou à la connexion
tags: [backend, nestjs, prisma, base, authentification, session, droits, journal, sse]
covers: [backend/src/domains/**, backend/src/services/**, backend/prisma/**]
reviewed: 2026-12-31
---

# Backend

État : connexion, comptes (API), rubriques et journée en place. Rapports en lecture seule sous `/api/reports` (tableau de bord, journées, comparaison, récapitulation, opérations) ; `domains/assistant` expose les outils de lecture et le point de discussion ; n8n est branché dans le compose ([infra](infra.md)).

## Journée
- États : `open`, `validated` (bouton), `locked` (le lendemain sans validation).
- L'heure est celle du serveur, fuseau `Indian/Antananarivo` (`services/clock-service.ts`).
- La clôture est appliquée par le serveur, dans la même transaction que l'écriture (`domains/journal/journal-repository-prisma.ts`).
- Une ligne peut porter une quantité et une unité (`quantity`, `unit`).
- Totaux calculés par le serveur ; étiquettes `in`, `out`, `neutral`. L'étiquette d'une rubrique (`defaultDirection`) est imposée ; `null` : au choix.

## Rapports
- `domains/report` : totaux (`sumTotals`, seule règle : le neutre ne compte pas dans le solde), regroupements, périodes de 400 jours au plus, lecture des opérations et des journées. Sert au plan A et au plan B.

## Outils de l'assistant
- `GET /api/assistant/tools/forecast?date=` : entrées et dépenses médianes, plus basses et plus hautes des 8 derniers mêmes jours (400 jours en arrière, ni la journée en cours ni les journées vides).
- `GET /api/assistant/tools/*` : lecture seule, pour n8n. Pas de session : jeton `Bearer` de 5 minutes lié à un utilisateur actif (`tool-token-store.ts`, en mémoire).
- `@Public()` n'y va jamais sans `ToolTokenGuard`. Aucune route d'écriture dans ce contrôleur.
- Documents de l'entreprise : `backend/assistant-docs/*.md`.
- `POST /api/assistant/chat` (session) : 20 questions par minute, 60 s d'attente. Sans `ASSISTANT_WEBHOOK_URL`, réponse simulée. Avec : appel de n8n avec l'en-tête `X-Rtn-Secret` (`ASSISTANT_WEBHOOK_SECRET`), jeton d'outil à part du message.
- Conversations gardées (`Conversation`, `ChatMessage`), sans limite de durée : `POST /assistant/chat` accepte `conversationId` et `replace` (réessai) ; l'historique donné au modèle vient de la base. `GET /assistant/conversations?q=`, `GET`, `PATCH` et `DELETE /assistant/conversations/:id`, chacun limité à son auteur (sinon 404).
- Chiffres affichés dans la discussion : ce que les outils `summary`, `compare`, `operations`, `days/:date`, `anomalies`, `changes`, `forecast` et `quantities` ont renvoyé pour la question est retenu avec le jeton (`tool-data-interceptor.ts`), puis joint à la réponse (`data`) et gardé avec elle. Le modèle ne les recopie pas.
- « Point du soir » (ou « point du jour », avec « hier » ou une date `JJ/MM`) : le serveur prépare lui-même les cartes journée, rubriques et « À vérifier » (`use-case/evening-report.ts`), quoi que consulte le modèle. Évolution comparée au même jour de la semaine précédente ; les modifications n'y figurent pas pour un agent.
- Estimation d'une période (`forecast?from&to`, 31 jours au plus) : somme des médianes de chaque jour ; un jour de la semaine saisi moins de 4 fois sur les 8 dernières semaines est tenu pour fermé (seuil à confirmer).
- `GET /api/assistant/tools/quantities` : quantités totalisées par libellé et unité, exactement tels que saisis.
- `GET /api/assistant/tools/changes` : lignes modifiées ou supprimées, refusé à un agent. `summary?groupBy=author` : totaux par personne.

## Droits et connexion
- Rôles `developer`, `admin`, `agent` : droits du tableau du [README](../README.md), vérifiés ici. Le masquage côté front ne protège rien.
- Toutes les routes exigent une session (garde globale dans `AuthModule`), sauf décorateur `@Public()` (connexion ; outils de l'assistant, gardés par leur jeton).
- Jeton opaque en cookie `HttpOnly`, seule son empreinte est en base. Cookie `Secure` sauf `COOKIE_SECURE=false`.
- Session 12 h ; blocage 15 min après 5 échecs ; mot de passe de 8 caractères au moins (durées à confirmer, voir [questions](questions.md)).
- Mot de passe oublié : `POST /api/users/:id/password-reset` donne un provisoire, lève le blocage et ferme les sessions. Un développeur bloqué passe par `create-developer.js`.

## Base
- Prisma 8 (`@prisma/orm-postgres`) : API différente des versions précédentes, lire la doc avant d'écrire.
- Dans `db.transaction`, n'utiliser que `tx`. Le code généré (`src/generated/`) ne se modifie pas.
- Les rubriques sont des lignes de la table `Category`, remplies par `prisma/seed.ts`, pas des constantes du code.
- `OperationHistory` : une trace par ligne modifiée ou supprimée, écrite dans la même transaction. Lue par `GET /api/reports/changes`.

## Temps réel
SSE sur `/api/events` : n'envoie que la date du journal modifié (et un `ping` toutes les 30 s) ; le front relit ensuite.

## Voir aussi
- [Architecture](architecture.md)
- [Frontend](frontend.md)
- [Infra](infra.md)
