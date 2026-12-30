# rtn_blueseed — Livre de comptes journalier

Application numérique qui reproduit le livre de comptes tenu à la main dans un cahier : saisie des mouvements d'argent d'une journée, classement par rubrique et récapitulation automatique.

C'est un **système de suivi financier journalier**, pas un logiciel de gestion de stock ni de comptabilité générale.

> **État du projet : initialisation.** Site web d'abord, application mobile ensuite. Les règles de calcul restent à confirmer (voir [Questions ouvertes](#questions-ouvertes)).

Les technos et la planification sont prises en charge par une autre personne (piste évoquée par le manager : Quasar, basé sur Vue.js).

- [Design](docs/DESIGN.md) (menu latéral et tableau de bord)
- [Assistant IA](docs/ASSISTANT_IA.md) (discussion avec Claude sur les comptes, en lecture seule)

## Principes de fonctionnement

1. **Saisie** : enregistrer les montants de chaque rubrique pendant la journée.
2. **Classement** : organiser les opérations selon les rubriques du cahier.
3. **Récapitulation** : calculer les totaux et vérifier la cohérence de la journée.

Chaque journée a sa propre fiche, indépendante des autres.

## Rubriques

| Rubrique | Description (interprétation à confirmer) |
|---|---|
| Vente Tsena | Ventes au marché / détail |
| Dépenses | Toutes les sorties d'argent de la journée |
| Vente gros payé | Ventes en gros déjà payées |
| Vente gros livré | Ventes en gros livrées |
| Transfer | Mouvements financiers par transfert |
| Achat avy @Tsena | Achats effectués au marché |
| Non livré | Éléments ou opérations non livrés |
| Arrivage | Montants ou références liés aux arrivages |
| Mvola | Mouvements par Mobile Money |
| Vola autre | Autres mouvements |
| Payé taloha | Argent reçu pour d'anciennes ventes |

Le sens exact de chaque rubrique et son effet sur les calculs doivent être validés avec la personne qui utilise le cahier.

## Saisie d'une opération

| Champ | Obligatoire | Remarque |
|---|---|---|
| Libellé | Oui | |
| Montant | Oui | En Ariary (Ar) |
| Rubrique | Oui | |
| Date | Automatique | Celle de la journée |
| Quantité, unité | Non | Rubriques de marchandises seulement (décision du 2026-12-30) |
| Observation | Non | |

Ni produits, ni prix unitaires, ni mouvements de stock.

Exemple :

```
Date : 29/12/2026

Vente Tsena
  Libellé 1     450 000 Ar
  Libellé 2     250 000 Ar
  Libellé 3     120 000 Ar
  Total         820 000 Ar
```

## Mode de saisie et cycle de vie d'une journée

La saisie se fait **comme dans Odoo** : un CRUD simple, avec pour chaque rubrique une liste de lignes que l'on ajoute, modifie ou supprime directement.

| État | Quand | Droits |
|---|---|---|
| Ouverte | Le jour même | Créer, lire, modifier, supprimer |
| Validée | Après le bouton « Valider » | Lecture seule |
| Verrouillée | Dès le lendemain, sans validation | Lecture seule, signalée « non validée » |

- Tout fonctionne **en temps réel** : les totaux et les écrans se mettent à jour dès la saisie.
- Le passage au lendemain se fait à minuit, heure de Madagascar, selon l'horloge du serveur.
- Le bouton **Valider** clôture la journée à la main. Une fenêtre de confirmation affiche la date et les totaux, et avertit : « Après validation, plus aucune opération ne pourra être ajoutée, modifiée ou supprimée. Cette action est irréversible. »
- Validation et verrouillage sont **définitifs** et appliqués côté serveur.
- Les listes et le tableau de bord se **filtrent par date**.

## Comptes et rôles

Connexion par identifiant et mot de passe. Il n'y a pas d'inscription libre : les comptes sont créés dans le **backoffice**, et les accès sont remis à la personne.

| Droit (proposition) | Développeur | Admin | Agent |
|---|---|---|---|
| Saisir et valider la journée | Non | Oui | Oui |
| Consulter l'historique et le tableau de bord | Oui | Oui | Oui |
| Créer et désactiver les comptes agents | Oui | Oui | Non |
| Créer les comptes admin | Oui | Non | Non |
| Maintenance technique | Oui | Non | Non |

Sécurité, sans compliquer l'usage :
- Mot de passe stocké haché, jamais en clair.
- Mot de passe provisoire, à changer à la première connexion.
- Blocage temporaire après plusieurs échecs.
- HTTPS et expiration de la session.
- Un compte est désactivé, pas supprimé, pour garder la trace de ses saisies.

## Fonctionnalités

**Gestion journalière**
- [ ] Créer une journée
- [ ] Ajouter, modifier et supprimer une opération (journée ouverte)
- [ ] Consulter les opérations d'une journée
- [ ] Valider une journée, avec demande de confirmation
- [ ] Afficher une journée validée en lecture seule

**Calculs automatiques (en temps réel)**
- [ ] Total par rubrique
- [ ] Total des entrées et des dépenses
- [ ] Solde journalier
- [ ] Récapitulation générale

**Historique**
- [ ] Consulter les journées et récapitulations précédentes
- [ ] Calendrier : cliquer sur une date pour revoir ses opérations et sa récapitulation
- [ ] Repérer dans le calendrier les journées en brouillon et validées
- [ ] Comparer plusieurs journées

**Exportation**
- [ ] Imprimer le livre journalier
- [ ] Exporter une journée en PDF
- [ ] Exporter les données en Excel

## Hors périmètre

Pas de gestion de stock, de produits, de fournisseurs, de clients, de commandes ni de factures. La quantité d'une ligne est une simple indication. Pas de calcul de bénéfice commercial. Pas de comptabilité générale avec plan comptable.

## Modèle de données

| Entité | Responsabilité |
|---|---|
| Journal | Une journée de comptes |
| Catégorie | Une rubrique du cahier (préconfigurée) |
| Opération | Un montant enregistré dans une rubrique |

```
Journal (1) ──── (N) Opération (N) ──── (1) Catégorie
```

## Principes de conception

- Interface simple, fidèle à la logique du cahier.
- Rubriques visibles et faciles d'accès.
- Saisie rapide et correction facile des erreurs.
- Totaux bien visibles.
- Historique chronologique.
- Montants en Ariary (Ar).
- Aucune connaissance comptable ou informatique requise.

Priorités : simplicité, rapidité de saisie, fiabilité des calculs, traçabilité.

## Questions ouvertes

À résoudre **avant** de coder les calculs ou les tableaux de bord : la logique de récapitulation est le cœur métier de l'application.

| Question | Enjeu |
|---|---|
| Une opération oubliée après minuit : comment la corriger ? | Verrouillage définitif |
| Le développeur doit-il voir les montants réels ? | Confidentialité |
| « Vente gros payé » et « Vente gros livré » sont-ils indépendants ? | Règles de calcul |
| « Non livré » est-il une dette, une vente en attente ou autre chose ? | Traitement |
| Mvola est-il une entrée, une sortie ou un compte de paiement ? | Exactitude du solde |
| « Transfer » est-il entrant ou sortant ? | Incidence financière |
| « Vola autre » est-il un solde ou une liste d'opérations ? | Structure |

## Prochaines étapes

1. Répondre aux questions ouvertes avec l'utilisateur du cahier, à partir de pages réelles.
2. Rédiger les règles de calcul et les vérifier sur quelques journées du cahier.
3. Transmettre cette définition à la personne chargée des technos et de la planification.
4. Maquetter les écrans de saisie et de récapitulation.

## Carte du projet

[Carte des fonctionnalités](docs/carte-fonctionnalites.md) — vérification : `npm run carte:check`.
