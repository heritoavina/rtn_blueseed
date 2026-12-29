---
title: Commandes et environnement
when: pour installer, lancer, tester ou construire
tags: [commandes, tests, build, lint, playwright, environnement]
covers: [package.json, backend/package.json, frontend/package.json, frontend/playwright.config.ts, tools/avec-base-test.mjs, .githooks/**]
reviewed: 2026-12-30
---

# Commandes et environnement

État : en place.

Installation : `npm install` dans `backend/` et `frontend/`. PostgreSQL et n8n : voir [infra](infra.md).

```bash
# Racine
npm test                       # tests backend, e2e API, build, parcours navigateur
npm run carte:check            # carte des fonctionnalités, routes et appels du front

# backend/
npm run build
npm run start:dev              # lit backend/.env (DATABASE_URL, PORT)
npm run start:test-db          # backend compilé sur rtn_test
npm run lint                   # oxlint
npx tsc -p tsconfig.json --noEmit
npm test                       # unitaires (*.spec.ts)
npx vitest run src/domains/journal/entities/journal-entity.spec.ts
npm run test:e2e               # API sur rtn_test
npm run test:e2e -- -t "nom du test"
npm run contract:emit          # après toute modification de prisma/schema.prisma
npm run db:migration:plan
npm run db:test:reset          # vide et remplit rtn_test
npm run db:test:demo           # même chose, plus 90 jours d'opérations fictives
npm run db:seed                # rubriques seulement, sur la base de DATABASE_URL
node dist/scripts/create-developer.js <identifiant>   # premier compte

# frontend/
npm run dev                    # proxy /api vers 127.0.0.1:3000
npm run typecheck
npm run lint:check             # « npm run lint » réécrit les fichiers
npm run build
npm run test:e2e               # Playwright avec le Chrome du système, environ 4 min
npx playwright test -g P10     # un seul parcours
```

## Tests
- Base de test : `rtn_test`, locale (127.0.0.1). Création : `CREATE DATABASE rtn_test`, puis `npm run db:test:init --prefix backend`. La réinitialisation refuse toute base non locale ou sans suffixe `_test`.
- Comptes de test : `admin`, `agent`, `dev` ; mot de passe dans `backend/prisma/seed.ts`.
- Les parcours lancent eux-mêmes le backend **compilé** (`npm run build` d'abord) et le front : les ports 3000 et 9000 doivent être libres.
- Sur une même base, ne pas lancer les tests API et les parcours en parallèle. En parallèle : donner à l'un `TEST_DB=rtn_b_test` (nom finissant par `_test`), et `TEST_PORT_API` / `TEST_PORT_WEB` si deux séries de parcours tournent.
- `CLOCK_TODAY=AAAA-MM-JJ` fige la date du serveur, uniquement sur une base locale `_test`.

## Hooks git (`git config core.hooksPath .githooks`)
- Au commit : `carte:check`, puis le contrôle des docs.
- Au push : `npm test`.

`carte:check` lit les décorateurs des `*-controller.ts` et les appels `api<T>('…', 'MÉTHODE')` et `new EventSource('/api/…')` du front : un appel écrit autrement lui échappe.

## Voir aussi
- [Infra](infra.md)
- [Journal de stabilisation](journal-stabilisation.md)
