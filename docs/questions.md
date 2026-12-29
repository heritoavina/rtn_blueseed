---
title: Questions en attente
when: avant de trancher un comportement non précisé
tags: [questions, décisions, arbitrages]
covers: []
reviewed: 2026-12-30
---

# Questions en attente

État : Q2, Q5 et Q6 réglées ; les autres attendent une réponse.

## Q1. Committer le code initial ?
Contexte : la mission interdit de commiter ce qui existait à son arrivée, or tout le code était non commité. Les commits « un par bug » sont donc impossibles.
Options : (a) un commit initial, puis des commits par correction ; (b) rien.
Recommandation : (a). En attendant : aucun commit.

## Q2. Table `Category` — réglé
Ajoutée le 2026-12-29 (prévue par le README) ; `Journee` renommée `Journal`.

## Q3. Durées de sécurité
Choisies faute de précision : blocage 15 min après 5 échecs, session 12 h, mot de passe 8 caractères au moins. À confirmer.

## Q4. Le développeur voit-il les montants ?
Actuellement oui, en lecture seule (question déjà ouverte dans le README).

## Q5. Backend dirigé par domaine — réglé
Appliqué, nomenclature en anglais. Domaines regroupés sous `backend/src/domains/` (choix de l'utilisateur).

## Q6. n8n — réglé
Démarré le 2026-12-29 avec l’accord de l’utilisateur (image `n8nio/n8n`, Docker Hub) : http://127.0.0.1:5678.

## Q7. Mot de passe oublié
Contexte : aucune réinitialisation n'existe, et un identifiant désactivé reste pris. Options : (a) réinitialisation par l'admin ou le développeur ; (b) rien. Recommandation : (a). En attendant : non construit (nouvelle fonctionnalité).

## Q8. Traçabilité des modifications
Contexte : une ligne modifiée ou supprimée ne garde ni auteur ni ancienne valeur, alors que le README met la traçabilité en priorité. Options : (a) historique des modifications ; (b) seulement `updatedBy` et `updatedAt` ; (c) rien. Recommandation : (a). En attendant : schéma inchangé.

## Voir aussi
- [Journal](journal-stabilisation.md)
- [Backend](backend.md)
