---
title: Design
when: avant de dessiner ou modifier un écran
tags: [design, écrans, menu, rubriques, maquette, boutons, couleurs]
covers: [frontend/src/layouts/**, backend/prisma/seed.ts]
reviewed: 2026-12-30
---

# Design

État : tout est en place sauf l'assistant. « Brouillon » désigne une journée ouverte.

Référence : la maquette [Dashboard des ventes](https://claude.ai/artifact/DUSMM1Mnt7BjF5hCrJnCuS) (2026-12-30), et sa version Quasar fournie en `dashboard-ventes.zip`, dont seule l'apparence est reprise : calculs, saisie et fonctions restent ceux décrits ici. L'ancienne [maquette](mockup/index.html) n'est plus suivie.

## Disposition

```
┌───────────────────┬──────────────────────────────────────────────┐
│ Menu           ‹  │ ≡ Menu  Tableau de bord      ‹  date  ›  (A) │
│                   │                                              │
│ Tableau de bord   │ Tendance        Entrées Sorties  7 30 90     │
│ Journée du jour   │ (courbe lissée)                              │
│ Vente Tsena     1 │                                              │
│ …                 │ [Vente Tsena] [Dépenses] [Vente gros payé] → │
│ Arrivage          │ [Mvola]       [Vola autre] [Non livré]     → │
│                   │                                (💬 Assistant)│
└───────────────────┴──────────────────────────────────────────────┘
```

La barre du haut et le contenu ont la même largeur (`.column-page`, 1240 px, marges comprises). Champ actif : fond teinté et trait violet en bas, sans cadre.

## Menu latéral (gauche, coulissant)

- Tableau de bord, Journée du jour
- Les rubriques, avec une icône et le nombre de lignes de la journée choisie, dans cet ordre :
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

Replié, il devient une colonne d'icônes (nom au survol). Sur mobile, il glisse par-dessus l'écran.

En haut à droite, un avatar avec l'initiale de l'identifiant ouvre le compte et « Déconnexion », avec confirmation.

## Assistant IA (en bas à droite)

Un bouton rond flottant, visible sur toutes les pages, ouvre une petite fenêtre de discussion sans quitter la page en cours.

- Fenêtre d'environ 360 × 500 px : historique, champ de saisie, bouton Envoyer.
- Boutons Réduire et Fermer ; la conversation est conservée quand on réduit.
- Sur mobile, la fenêtre s'ouvre en plein écran.

## Tableau de bord

- **Temps réel** : il se met à jour dès qu’une opération est saisie.
- **Journée** : première carte, entrées, sorties et solde de la date choisie.
- **Tendance** : entrées et sorties par jour, sur 7, 30 ou 90 jours jusqu'à la date choisie ; seuls les jours saisis sont tracés.
- **Cahier** : un tableau par rubrique pour la date choisie (N°, libellé, montant, total), sur deux rangées qui défilent horizontalement.

Le choix des rubriques comptées en entrées, en sorties et dans le solde reste à confirmer.

## Page de la journée

Elle sert à arrêter la caisse. À gauche, le solde : entrées, sorties, puis solde souligné d'un double trait. À droite, la clôture : valider, imprimer, exporter.

## Page d'une rubrique

Tableau saisi case par case : N° (automatique), libellé, sens, montant en Ariary, suppression. Recherche par libellé, total en bas.

- Total d'une rubrique = entrées − sorties (décision du 2026-12-30). Une rubrique qui n'a que des lignes Neutre affiche leur somme, « Total neutre ».
- L'observation ne se saisit plus ; celles déjà enregistrées restent en base, à l'impression et dans l'export.
- Une ligne s'enregistre quand on la quitte, une fois complète.
- `Entrée` enregistre la ligne et passe à la suivante ; les flèches haut et bas changent de ligne.
- Un clic sur l'étiquette change le sens : Entrée, Sortie, Neutre.
- La suppression d'une ligne enregistrée demande confirmation.
- Le tableau s'affiche même avant la création de la journée ; la première ligne la crée.
- Une journée non modifiable, ou un compte développeur, donne une lecture seule.

## Où créer

| Page | Bouton | Effet |
|---|---|---|
| Journée du jour | `Nouvelle journée` si elle n'existe pas, sinon `Valider` | Créer ou clôturer la journée |
| Rubrique | `Ajouter une ligne` | Saisie dans le tableau |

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
- **Journée non modifiable :** mention « Validée » ou « Verrouillée, non validée ». L'état de la journée est toujours à côté du titre, dans la barre du haut.
- **Date :** flèches et bouton calendrier en haut à droite, sur le tableau de bord, la journée et les rubriques.
- **Backoffice :** menu « Utilisateurs », visible par l'admin et le développeur.

## Voir aussi
- [Frontend](frontend.md)
- [Assistant IA](ASSISTANT_IA.md)
