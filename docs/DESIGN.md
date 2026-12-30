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
  11. Payé taloha

Replié, il devient une colonne d'icônes (nom au survol). Sur mobile, il glisse par-dessus l'écran.

En haut à droite, un avatar avec l'initiale de l'identifiant ouvre le compte et « Déconnexion », avec confirmation.

## Assistant IA (en bas à droite)

Un bouton rond flottant, visible sur toutes les pages, ouvre une petite fenêtre de discussion sans quitter la page en cours.

- Fenêtre d'environ 360 × 500 px : historique, champ de saisie, bouton Envoyer.
- Boutons Réduire et Fermer ; la conversation est conservée quand on réduit.
- Sur mobile, la fenêtre s'ouvre en plein écran.

## Tableau de bord

- **Temps réel** : il se met à jour dès qu’une opération est saisie.
- **Tendance** : entrées et sorties par jour, sur 7, 30 ou 90 jours jusqu'à la date choisie ; seuls les jours saisis sont tracés.
- **Cahier** : un tableau par rubrique pour la date choisie (N°, libellé, montant, total), sur deux rangées qui défilent horizontalement. La quantité et l'unité sont sous le libellé.
- **Vola dispo** : première carte du cahier, même forme que les rubriques. Elle reprend le récapitulatif de fin de page du client.

`Vola dispo = Vola tsena + Vola gros + Autres − Mvola − Dépenses + Payé taloha`

Règle relevée sur une page réelle (11 049 900 Ar) et confirmée le 2026-12-30. « Vola gros » = Vente gros payé, « Autres » = Vola autre. Mvola est retiré : cet argent n'est pas dans la caisse. Le calcul est fait par le serveur (`cash-entity.ts`). Ce n'est pas le solde de la journée, qui reste entrées − sorties sur la page de la journée.

Le choix des rubriques comptées en entrées, en sorties et dans le solde reste à confirmer.

## Page de la journée

Elle sert à arrêter la caisse. À gauche, le solde : entrées, sorties, puis solde souligné d'un double trait. À droite, la clôture : valider, imprimer, exporter.

## Page d'une rubrique

Tableau saisi case par case : N° (automatique), libellé, quantité et unité, sens, montant en Ariary, actions. Recherche par libellé, total en bas.

- Total d'une rubrique = entrées − sorties (décision du 2026-12-30). Une rubrique qui n'a que des lignes Neutre affiche leur somme, « Total neutre ».
- L'observation ne se saisit plus ; celles déjà enregistrées restent en base, à l'impression et dans l'export.
- Les 11 rubriques ont le même tableau. Quantité et unité sont facultatives. L'unité se choisit dans une liste ou s'écrit librement. Le montant n'est jamais calculé.
- Une ligne s'enregistre quand on la quitte, une fois complète, ou avec ✓.
- État visible sur la ligne : repère corail et ✓ (à enregistrer), roue (envoi), vert et coche deux secondes (enregistrée). Le bas du tableau dit combien de lignes restent, ou ce qui manque.
- `Échap` annule la modification. Quitter la page avec une ligne non enregistrée demande confirmation.
- `Entrée` enregistre la ligne et passe à la suivante ; les flèches haut et bas changent de ligne.
- Sens : fixe dans cinq rubriques (voir « Entrées et sorties »), sinon choisi dans une liste : Entrée, Sortie, Neutre. Les deux listes ont le même aspect (`CellPicker.vue`) : flèches et `Entrée`, `Échap` ferme.
- La suppression d'une ligne enregistrée demande confirmation.
- Le tableau s'affiche même avant la création de la journée ; la première ligne la crée.
- Une journée non modifiable, ou un compte développeur, donne une lecture seule.

## Où créer

| Page | Bouton | Effet |
|---|---|---|
| Journée du jour | `Nouvelle journée` si elle n'existe pas, sinon `Valider` | Créer ou clôturer la journée |
| Rubrique | `Ajouter une ligne` | Saisie dans le tableau |

## Entrées et sorties

Chaque ligne porte une étiquette, imposée par la rubrique ou choisie à la saisie.

| Étiquette | Couleur | Signe | Effet sur le solde |
|---|---|---|---|
| Entrée | Vert | `+` | Ajoutée |
| Sortie | Rouge | `−` | Soustraite |
| Neutre | Gris | aucun | Affichée, non comptée |

`Solde de la journée = total des entrées − total des sorties`

Le signe accompagne toujours la couleur, pour rester lisible à l'impression et pour les daltoniens.

Règle décidée le 2026-12-30, vérifiée par le serveur (`save-operation.ts`) :

| Rubrique | Sens |
|---|---|
| Vente Tsena, Vente gros payé, Vente gros livré, Payé taloha | Toujours Entrée |
| Dépenses | Toujours Sortie |
| Vola autre, Mvola, Transfer, Achat avy @Tsena, Non livré, Arrivage | À choisir : Entrée, Sortie ou Neutre |

Une ligne enregistrée avant cette règle garde son sens ; elle est mise en règle si on la modifie.

## Connexion, validation et backoffice

- **Connexion :** identifiant, mot de passe, bouton « Se connecter ». `Entrée` passe au champ suivant, puis connecte.
- **Validation :** bouton « Valider la journée », puis fenêtre de confirmation avec la date, les totaux, l'avertissement et les boutons « Annuler » et « Valider définitivement ».
- **Journée non modifiable :** mention « Validée » ou « Verrouillée, non validée ». L'état de la journée est toujours à côté du titre, dans la barre du haut.
- **Date :** flèches et bouton calendrier en haut à droite, sur le tableau de bord, la journée et les rubriques.
- **Backoffice :** menu « Utilisateurs », visible par l'admin et le développeur.

## Voir aussi
- [Frontend](frontend.md)
- [Assistant IA](ASSISTANT_IA.md)
