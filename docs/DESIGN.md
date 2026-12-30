---
title: Design
when: avant de dessiner ou modifier un écran
tags: [design, écrans, menu, rubriques, maquette, boutons, couleurs]
covers: [frontend/src/layouts/**, backend/prisma/seed.ts]
reviewed: 2026-12-30
---

# Design

État : menu, rubriques, étiquettes et validation en place. Tableau de bord, calendrier, historique, assistant et boutons ronds mobiles seulement prévus. « Brouillon » désigne une journée ouverte.

Référence : la vue « Dashboards » d'Odoo (menu à gauche, filtre en haut, cartes de chiffres, courbe, tableaux).

Maquette cliquable avec données fictives : [ouvrir](mockup/index.html).

## Disposition

```
┌───────────────────┬──────────────────────────────────────────────┐
│ ≡ Menu            │ Tableau de bord            Période ▾         │
│                   │                                              │
│ Tableau de bord   │ [Entrées] [Dépenses] [Solde] [Vente Tsena]   │
│ Journée du jour   │                                              │
│ Calendrier        │ Évolution par jour (courbe)                  │
│ Historique        │                                              │
│                   │ Dernières entrées     Dernières dépenses     │
│ RUBRIQUES         │ Date Libellé Montant  Date Libellé Montant   │
│  Vente Tsena      │                                              │
│  Dépenses         │                                              │
│  Vente gros payé  │                                              │
│  Vola autre       │                                              │
│  Mvola            │                                              │
│  Vente gros livré │                                              │
│  Transfer         │                                              │
│  Achat avy @Tsena │                                              │
│  Non livré        │                                              │
│  Arrivage         │                                (💬 Assistant)│
└───────────────────┴──────────────────────────────────────────────┘
```

## Menu latéral (gauche, repliable)

- Tableau de bord
- Journée du jour
- Calendrier
- Historique
- Rubriques, dans cet ordre :
  1. Vente Tsena
  2. Dépenses
  3. Vente gros payé
  4. Vola autre
  5. Mvola
  6. Vente gros livré
  7. Transfer
  8. Achat avy @Tsena
  9. Non livré
  10. Arrivage

Sur mobile, le menu glisse par-dessus l'écran et se ferme après un choix.

## Assistant IA (en bas à droite)

Un bouton rond flottant, visible sur toutes les pages, ouvre une petite fenêtre de discussion sans quitter la page en cours.

- Fenêtre d'environ 360 × 500 px : historique, champ de saisie, bouton Envoyer.
- Boutons Réduire et Fermer ; la conversation est conservée quand on réduit.
- Sur mobile, la fenêtre s'ouvre en plein écran.
- Sur grand écran, un bouton l'agrandit en volet à droite, sur toute la hauteur (640 px au plus) ; le même bouton la rétrécit.
- Les réponses sont mises en forme (gras, listes, tableaux). Les liens et les images n'y sont jamais actifs.

## Tableau de bord

- **Temps réel** : le tableau de bord se met à jour dès qu’une opération est saisie, sans recharger la page (prévu).
- **Filtre de période** : aujourd'hui, 7 jours, 30 jours, 90 jours, dates choisies.
- **Cartes** : montant de la période et variation par rapport à la période précédente. Pour les dépenses, une hausse est affichée en rouge.
- **Courbe** : évolution jour par jour.
- **Tableaux** : dernières entrées et dernières dépenses ; un clic ouvre la journée.

Le choix des rubriques comptées en entrées, en sorties et dans le solde reste à confirmer.

## Page d'une rubrique

Liste des opérations façon Odoo (date, libellé, montant, observation) avec le total en bas. Les lignes d'une journée validée sont en lecture seule.

## Où créer

Comme dans Odoo, le bouton principal est **en haut à gauche** de la page, à côté du titre.

| Page | Bouton | Effet |
|---|---|---|
| Tableau de bord | `+ Nouvelle opération` | Choisir la rubrique, saisir libellé et montant ; enregistrée dans la journée du jour |
| Journée du jour | `+ Nouvelle journée` si elle n'existe pas, sinon `Valider` | Créer ou clôturer la journée |
| Rubrique | `+ Nouveau` et « Ajouter une ligne » sous la liste | Saisie directe dans la liste |
| Calendrier | Clic sur une date sans journée | Proposer de créer la journée |

- `Entrée` enregistre la ligne et en ouvre une nouvelle, pour saisir vite.
- Sur mobile, le bouton devient un bouton rond `+` en bas à gauche (la droite est réservée à l'assistant).
- Sur une journée validée, les boutons de création sont masqués.

## Entrées et sorties

Chaque ligne porte une étiquette, proposée automatiquement selon la rubrique et modifiable tant que la journée est en brouillon.

| Étiquette | Couleur | Signe | Effet sur le solde |
|---|---|---|---|
| Entrée | Vert | `+` | Ajoutée |
| Sortie | Rouge | `−` | Soustraite |
| Neutre | Gris | aucun | Affichée, non comptée |

`Solde de la journée = total des entrées − total des sorties`

Le signe accompagne toujours la couleur, pour rester lisible à l'impression et pour les daltoniens.

Valeurs par défaut, **à confirmer avec l'utilisateur du cahier** :

| Rubrique | Par défaut |
|---|---|
| Vente Tsena, Vente gros payé | Entrée |
| Dépenses, Achat avy @Tsena | Sortie |
| Vente gros livré, Non livré, Arrivage | Neutre |
| Mvola, Transfer, Vola autre | À choisir à la saisie |

## Connexion, validation et backoffice

- **Connexion :** identifiant, mot de passe, bouton « Se connecter ».
- **Validation :** bouton « Valider la journée », puis fenêtre de confirmation avec la date, les totaux, l'avertissement et les boutons « Annuler » et « Valider définitivement ».
- **Journée non modifiable :** mention « Validée » ou « Verrouillée, non validée ».
- **Filtre par date :** sur le tableau de bord, les rubriques et l'historique.
- **Backoffice :** menu « Utilisateurs », visible par l'admin et le développeur.

## Voir aussi
- [Frontend](frontend.md)
- [Assistant IA](ASSISTANT_IA.md)
