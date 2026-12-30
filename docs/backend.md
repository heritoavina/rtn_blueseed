---
title: Backend
when: avant de toucher au serveur, à la base ou à la connexion
tags: [backend, nestjs, prisma, base, authentification, session, droits, journal, sse]
covers: [backend/src/domains/**, backend/src/services/**, backend/prisma/**]
reviewed: 2026-12-30
---

# Backend

État : connexion, comptes (API), rubriques et journée en place. Rapports en lecture seule sous `/api/reports` (tableau de bord, journées, comparaison, récapitulation, opérations) ; `domains/assistant` vide.

## Journée
- États : `open`, `validated` (bouton), `locked` (le lendemain sans validation).
- L'heure est celle du serveur, fuseau `Indian/Antananarivo` (`services/clock-service.ts`).
- La clôture est appliquée par le serveur, dans la même transaction que l'écriture (`domains/journal/journal-repository-prisma.ts`).
- Totaux calculés par le serveur ; étiquettes `in`, `out`, `neutral`. L'étiquette d'une rubrique (`defaultDirection`) est imposée ; `null` : au choix.

## Rapports
- `domains/report` : totaux (`sumTotals`, seule règle : le neutre ne compte pas dans le solde), regroupements, périodes de 400 jours au plus, lecture des opérations et des journées. Sert au plan A et au plan B.

## Droits et connexion
- Rôles `developer`, `admin`, `agent` : droits du tableau du [README](../README.md), vérifiés ici. Le masquage côté front ne protège rien.
- Toutes les routes exigent une session (garde globale dans `AuthModule`), sauf décorateur `@Public()`.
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
