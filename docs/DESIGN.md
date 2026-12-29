# Design

Référence : la vue « Dashboards » d'Odoo (menu à gauche, filtre en haut, cartes de chiffres, courbe, tableaux).

## Disposition

```
┌────────────────┬──────────────────────────────────────────────┐
│ ≡ Menu         │ Tableau de bord            Période ▾         │
│                ├──────────────────────────────────────────────┤
│ Tableau de bord│ [Entrées] [Dépenses] [Solde] [Vente Tsena]   │
│ Journée du jour│                                              │
│ Calendrier     │ Évolution par jour (courbe)                  │
│                │                                              │
│ RUBRIQUES      │ Dernières entrées     Dernières dépenses     │
│  Vente Tsena   │ Date Libellé Montant  Date Libellé Montant   │
│  Dépenses      │                                              │
│  …             │                                              │
│ Assistant IA   │                                              │
└────────────────┴──────────────────────────────────────────────┘
```

## Menu latéral (gauche, repliable)

- Tableau de bord
- Journée du jour
- Calendrier
- Historique
- Rubriques : Vente Tsena, Dépenses, Vente gros payé, Vente gros livré, Transfer, Achat avy @Tsena, Non livré, Arrivage, Mvola, Vola autre
- Assistant IA

Sur mobile, le menu glisse par-dessus l'écran et se ferme après un choix.

## Tableau de bord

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
- Sur mobile, le bouton devient un bouton rond `+` en bas à droite.
- Sur une journée validée, les boutons de création sont masqués.

## Composants Quasar

| Élément | Composant |
|---|---|
| Menu latéral | `QLayout`, `QDrawer` |
| Cartes | `QCard` |
| Listes et tableaux | `QTable` |
| Calendrier | `QDate` |
| Courbe | Chart.js avec `vue-chartjs` |
