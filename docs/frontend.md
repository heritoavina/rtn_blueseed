---
title: Frontend
when: avant de toucher aux écrans, aux routes ou aux appels
tags: [frontend, quasar, vue, pages, composables, services, router, temps réel]
covers: [frontend/src/**]
reviewed: 2026-12-31
---

# Frontend

État : tous les écrans sont en place, avec le style de la maquette « Dashboard des ventes » (`css/app.scss`), et la fenêtre de l’assistant. Le titre de page passe par `components/PageTitle.vue`.

## Règles
- Page, puis composable de page, puis service (ou store). Une page ne fait qu'assembler.
- Un composant reçoit des props et émet des événements.
- Seuls les services appellent HTTP.
- Un rôle n'importe jamais depuis les pages d'un autre rôle.
- `meta.roles` sur la route parente : confort d'affichage, la protection est côté [backend](backend.md).
- Tailwind avec le préfixe `tw:`.
- Seule la réponse de l'assistant est rendue en HTML (`markdown-it`, HTML, liens et images désactivés) : ne pas les réactiver, les libellés saisis peuvent se retrouver dans la réponse.

- Fenêtre de l'assistant : `components/assistant/` (discussion et liste des conversations) ; la conversation en cours est tenue par `composables/useAssistant.ts`. Les boîtes de dialogue ouvertes depuis la fenêtre passent `z-index: 7000`. `DataBlocks.vue` montre les chiffres du serveur, une carte par type (`kind` : journée, comparaison, à vérifier, estimation, quantités ; sinon totaux, barres, tableau triable, CSV). Les questions proposées sous la dernière réponse viennent d'une liste fixe (`followUps`). L'heure des messages n'est connue que pour la session en cours. Dictée : `composables/useDictation.ts` (service vocal du navigateur, la voix sort de la machine).

- Adresses sans « # » (`vueRouterMode: 'history'`) : tout serveur web doit rendre `index.html` pour une adresse inconnue (`docker/app/nginx.conf`, `docker/production/Caddyfile`).

## Date choisie
Elle vit dans l'adresse (`?date=`, ou `/journal/<date>`). `components/DayNav.vue`, dans la barre du haut, la change.

## Saisie en ligne
`pages/shared/journal/composables/components/useLineSheet.ts` : une copie locale seulement pour les lignes en cours de saisie ; une ligne n'est envoyée que complète.

## Temps réel
Tableau de bord, calendrier, historique et récapitulation passent par `composables/useLive.ts`.
Un événement peut être manqué : `watchJournals` (`services/journal.ts`) recharge à chaque ouverture du flux et le rouvre après une réponse d'erreur.

## Voir aussi
- [Architecture](architecture.md)
- [Design](DESIGN.md)
- [Carte des fonctionnalités](carte-fonctionnalites.md)
