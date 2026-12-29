---
title: Architecture
when: avant d’ajouter un domaine, une page, un rôle ou un cas d’usage
tags: [architecture, arborescence, domaine, couches]
covers: [backend/src/app/**, backend/src/domains/*/*-module.ts, frontend/src/router/**]
reviewed: 2026-12-30
---

# Architecture

État : en place pour `auth`, `user`, `category`, `journal`. Les règles de dépendance ne sont vérifiées par aucun outil.

## Backend
```
backend/prisma/        schema.prisma, seed.ts, migrations/
backend/src/
  app/                 module racine et configuration
  domains/<domain>/    <domain>-module.ts, -controller.ts, -repository-prisma.ts, entities/, use-case/
  services/            base, mots de passe, jetons, horloge, temps réel
  common/              erreurs, filtres
  generated/           généré par « npm run contract:emit »
```
- Contrôleur, puis cas d'usage (un fichier, classe `XxxUseCase`, méthode `exec`), puis dépôt.
- Seuls les dépôts parlent à la base. Droits, états et calculs sont vérifiés ici.

## Frontend
```
frontend/src/
  layouts/             AuthLayout, AppLayout
  pages/{auth,shared,admin}/<domain>/   XxxPage.vue, components/, composables/{pages,components}/
  router/routes/       un fichier par espace, meta.roles sur la route parente
  services/  stores/  composables/  types/
```
- Page, puis composable de page, puis service (ou store). Un composant reçoit des props et émet des événements.
- Seuls les services appellent HTTP.

## Ajouter
- **Un domaine** : dossier sous `backend/src/domains/`, module ajouté à `app/app-module.ts` ; même nom sous `pages/`, `services/`, `types/`.
- **Un cas d'usage** : fichier dans `use-case/`, déclaré dans le module du domaine.
- **Une page** : sous `pages/<espace>/<domain>/`, route dans `router/routes/`, citée dans la carte.
- **Un rôle** : `Role` (back et front), `meta.roles`, menu dans `AppLayout`.
- **Le schéma** : modifier `prisma/schema.prisma`, puis `npm run contract:emit` et `npm run db:migration:plan`.

## Voir aussi
- [Backend](backend.md)
- [Frontend](frontend.md)
- [Commandes](commandes.md)
- [Carte des fonctionnalités](carte-fonctionnalites.md)
