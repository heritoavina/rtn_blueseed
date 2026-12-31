---
title: Assistant IA
when: avant de construire la discussion avec Claude
tags: [assistant, ia, claude, confidentialité]
covers: []
reviewed: 2026-12-31
---

# Assistant IA (Claude)

État : discussion et outils en place, sur données de démo. Suite : [plan C](plans/c-assistant-besoins.md).

Une discussion intégrée à l'application pour interroger les comptes en français (ou en malgache, à tester).

## Ce qu'il peut faire

| Demande | Exemple | Source |
|---|---|---|
| Comprendre une journée | « Que s'est-il passé le 29/12 ? » | Opérations de la journée |
| Comparer des périodes | « Pourquoi les dépenses ont augmenté cette semaine ? » | Historique |
| Vérifier les calculs | « Le solde d'hier est-il juste ? » | Recalcul fait par l'application |
| Repérer des anomalies | Doublons, montants inhabituels, jours manquants | Contrôles faits par l'application |
| Estimer une journée | « Une estimation pour demain ? » | Calcul fait par l'application : médiane, plus basse et plus haute des 8 derniers mêmes jours de la semaine, journées en cours ou vides écartées ; les fêtes ne sont pas prises en compte |
| Questions sur l'entreprise | Signification des rubriques, procédures | Documents fournis par l'entreprise |

## Règles

- **Lecture seule :** l'assistant ne crée, ne modifie, ne supprime et ne valide rien.
- **Les calculs viennent du code :** l'application calcule les totaux et les écarts, l'assistant les explique. Il ne recalcule pas de tête.
- **Sources visibles :** chaque réponse indique les dates et opérations utilisées.
- **Limites :** il ne connaît que les données et documents qu'on lui donne. Il signale des anomalies dans les comptes, mais ne remplace pas un audit de sécurité de l'application.
- **Droits :** il n'accède qu'à ce que l'utilisateur connecté a le droit de voir.

## À valider avant de développer

- **Confidentialité :** les données consultées sont envoyées à Anthropic. Le manager doit l'accepter.
- **Conservation :** vérifier combien de temps les données envoyées sont conservées.
- **Coût :** l'utilisation de Claude est facturée. Fixer un budget.
- **Documents de l'entreprise :** lesquels fournir, et qui les met à jour ?

## Voir aussi
- [Design](DESIGN.md)
- [Questions](questions.md)
