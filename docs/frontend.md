---
title: Frontend
when: avant de toucher aux écrans, aux routes ou aux appels
tags: [frontend, quasar, vue, pages, composables, services, router, temps réel]
covers: [frontend/src/**]
reviewed: 2026-12-30
---

# Frontend

État : tous les écrans hors assistant sont en place, avec l'identité « Le tampon » (`css/app.scss`, polices dans `assets/fonts`).

## Règles
- Page, puis composable de page, puis service (ou store). Une page ne fait qu'assembler.
- Un composant reçoit des props et émet des événements.
- Seuls les services appellent HTTP.
- Un rôle n'importe jamais depuis les pages d'un autre rôle.
- `meta.roles` sur la route parente : confort d'affichage, la protection est côté [backend](backend.md).
- Tailwind avec le préfixe `tw:`.

## Temps réel
Tableau de bord, calendrier, historique et récapitulation passent par `composables/useLive.ts`.
Un événement peut être manqué : `watchJournals` (`services/journal.ts`) recharge à chaque ouverture du flux et le rouvre après une réponse d'erreur.

## Voir aussi
- [Architecture](architecture.md)
- [Design](DESIGN.md)
- [Carte des fonctionnalités](carte-fonctionnalites.md)
