---
title: Frontend
when: avant de toucher aux écrans, aux routes ou aux appels
tags: [frontend, quasar, vue, pages, composables, services, router, temps réel]
covers: [frontend/src/**]
reviewed: 2026-12-30
---

# Frontend

État : connexion, mot de passe, journée, rubriques et fenêtre de l’assistant en place. Tableau de bord, calendrier, historique et utilisateurs sont des pages vides.

## Règles
- Page, puis composable de page, puis service (ou store). Une page ne fait qu'assembler.
- Un composant reçoit des props et émet des événements.
- Seuls les services appellent HTTP.
- Un rôle n'importe jamais depuis les pages d'un autre rôle.
- `meta.roles` sur la route parente : confort d'affichage, la protection est côté [backend](backend.md).
- Tailwind avec le préfixe `tw:`.
- Seule la réponse de l'assistant est rendue en HTML (`markdown-it`, HTML, liens et images désactivés) : ne pas les réactiver, les libellés saisis peuvent se retrouver dans la réponse.

## Temps réel
Un événement peut être manqué : `watchJournals` (`services/journal.ts`) recharge à chaque ouverture du flux et le rouvre après une réponse d'erreur.

## Voir aussi
- [Architecture](architecture.md)
- [Design](DESIGN.md)
- [Carte des fonctionnalités](carte-fonctionnalites.md)
