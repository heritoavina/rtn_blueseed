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

Entre la journée et les rubriques : « Historique », puis « Utilisateurs », pour l'admin et le développeur seulement.

Replié, il devient une colonne d'icônes (nom au survol). Sur mobile, il glisse par-dessus l'écran.

En haut à droite, un avatar avec l'initiale de l'identifiant ouvre le compte et « Déconnexion », avec confirmation.

## Assistant IA (en bas à droite)

Un bouton rond flottant, visible sur toutes les pages, ouvre une petite fenêtre de discussion sans quitter la page en cours.

- Fenêtre d'environ 360 × 500 px : historique, champ de saisie, bouton Envoyer.
- Boutons Réduire et Fermer ; la conversation est conservée quand on réduit.
- Sur mobile, la fenêtre s'ouvre en plein écran.
- Sur grand écran, un bouton l'agrandit en volet à droite, sur toute la hauteur (640 px au plus) ; le même bouton la rétrécit.
- Les réponses sont mises en forme (gras, listes, tableaux). Les liens et les images n'y sont jamais actifs.

## Tableau de bord

- **Temps réel** : il se met à jour dès qu’une opération est saisie.
- **Tendance** : entrées et sorties par jour, sur 7, 30 ou 90 jours jusqu'à la date choisie ; seuls les jours saisis sont tracés.
- **Cahier** : un tableau par rubrique pour la date choisie (N°, libellé, montant, total), sur deux rangées qui défilent horizontalement. La quantité et l'unité sont sous le libellé. L'en-tête de chaque carte, avec sa flèche, ouvre la rubrique à la même date ; sur la première carte, chaque ligne aussi.
- **Journée** : première carte. Le total de chacune des 11 rubriques, puis le solde, qui est leur somme : le même que sur la page de la journée. Le sens choisi à la saisie donne le signe, y compris pour Mvola. Un montant Neutre est affiché « non compté ».

Décision du 2026-12-30, vérifiée sur une page réelle du cahier : 5 380 000 + 24 954 000 + 9 120 000 − 500 000 (Mvola, en Sortie) − 29 304 100 + 1 400 000 = 11 049 900. Elle remplace la règle « Vola dispo » qui retirait toujours Mvola et ne prenait que 6 rubriques.

## Page de la journée

Elle sert à arrêter la caisse. À gauche, le solde : entrées, sorties, puis solde souligné d'un double trait. À droite, la clôture : valider, imprimer, exporter. En dessous, le total de chaque rubrique (lignes, entrées, sorties, solde) ; un clic sur la ligne ouvre la rubrique.

Le livre imprimé donne les lignes et le total de chaque rubrique.

## Historique

Une seule carte, ses onglets en tête : Calendrier (état et solde de chaque jour), Journées (un clic ouvre le jour, 2 à 5 cases cochées se comparent), Récapitulation (par rubrique ou par mois), Modifications. Tous les tableaux de totaux ont le style `.sums` de `app.scss`.

## Modifications

Onglet de l'historique, pour l'admin et le développeur : qui a modifié ou supprimé quelle ligne, quand, avec l'ancienne et la nouvelle valeur. Personne ne peut effacer cette trace depuis l'application.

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
- **Utilisateurs :** visible par l'admin et le développeur. Les personnes sont rangées par rôle (admin, développeur, agent), avec ce que le rôle permet et l'état du compte : actif, mot de passe provisoire, bloqué, désactivé. « Nouveau mot de passe » donne un provisoire affiché une seule fois.

## Voir aussi
- [Frontend](frontend.md)
- [Assistant IA](ASSISTANT_IA.md)
