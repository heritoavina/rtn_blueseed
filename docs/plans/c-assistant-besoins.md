---
title: Plan C, besoins validés de l'assistant
when: pour ajouter une fonction à la discussion avec l'assistant
tags: [plan, assistant, chat, conversations, graphiques]
covers: []
reviewed: 2026-12-31
---

# Plan C : besoins validés de l'assistant (2026-12-31)

Suite du [plan B](b-assistant.md). Branche `feat/assistant-besoins`. Les chiffres affichés viennent de l'application, pas du texte du modèle.

## Lot 1 : sans changer la base
- [x] 1. Modifications et suppressions lisibles par l'assistant (admin, développeur).
- [x] 2 et 4. Point du soir et questions toutes prêtes.
- [x] 3. Sources en français, ouvrant la journée quand la source porte sur un seul jour.
- [x] 8. Totaux par agent (`groupBy=author`).
- [x] 10. Copier et réessayer.
- [ ] 9. Vérifier les réponses sur la hausse des dépenses avec de vraies questions.

## Lot 2 : conversations (nouvelles tables)
- [x] 5. `Conversation` (auteur, titre, dates) et `ChatMessage` (rôle, texte, sources), gardées sans limite.
- [x] 6 et 17. Liste, nouvelle, renommer, rechercher, supprimer : chacun ne voit que les siennes.

## Lot 3 : affichage
- [x] 7. Cartes de totaux : le serveur transmet les totaux des outils à l'écran.
- [x] 12 et 13. Graphiques, tableaux triables, CSV (réutiliser le graphique du tableau de bord et `utils/csv`).
- [x] 18 et 20. Largeur du volet, impression.

## Lot 4 : à préciser avant de coder
- [ ] 11. Arrêt fait ; reste la réponse au fil de l'eau : vérifier ce que n8n permet.
- [x] 14. Prévision semaine ou mois : somme des estimations journalières, jours habituellement fermés ignorés.
- [x] 15. Quantités : par libellé et unité, tels que saisis.
- 16. Résumé du soir sur téléphone : abandonné (aucun canal voulu).
- [x] 19. Dictée : accepter qu'un service externe reçoive la voix.
