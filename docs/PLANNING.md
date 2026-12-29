# Planning — version web

Hypothèses : un développeur à plein temps, début le **lundi 4 janvier 2027**, du lundi au vendredi. Les dates sont à ajuster avec le manager.

## Vue d'ensemble

| Phase | Dates | Durée | Terminé quand |
|---|---|---|---|
| 0. Cadrage | 4 – 6 janv. | 3 j | Règles vérifiées sur des pages du cahier |
| 1. Socle | 7 – 11 janv. | 3 j | On peut se connecter |
| 2. Saisie | 12 – 18 janv. | 5 j | Une journée complète peut être saisie |
| 3. Validation | 19 – 20 janv. | 2 j | Toute écriture après validation est refusée |
| 4. Récapitulation | 21 – 26 janv. | 4 j | Résultats identiques au cahier |
| 5. Tableau de bord et historique | 27 janv. – 3 févr. | 6 j | On consulte et compare les journées |
| 6. Exports | 4 – 8 févr. | 3 j | Impression, PDF et Excel conformes |
| 7. Assistant IA | 9 – 15 févr. | 5 j | Les réponses chiffrées correspondent aux données |
| 8. Recette et mise en ligne | 16 – 22 févr. | 5 j | L'utilisateur saisit une journée réelle |

**Total : 36 jours ouvrés. Mise en ligne prévue le 22 février 2027.**

## Tâches

### 0. Cadrage
- [ ] Répondre aux questions ouvertes du README avec l'utilisateur du cahier
- [ ] Faire accepter par le manager l'envoi des données à Anthropic
- [ ] Valider le design et l'hébergement

### 1. Socle
- [ ] Créer `apps/web` (Quasar) et `apps/api` (NestJS)
- [ ] PostgreSQL avec Docker, schéma Prisma, rubriques préconfigurées
- [ ] Connexion et menu latéral

### 2. Saisie
- [ ] Créer une journée
- [ ] Liste par rubrique : ajouter, modifier, supprimer
- [ ] Total par rubrique

### 3. Validation
- [ ] Bouton Valider avec confirmation
- [ ] Lecture seule dans l'interface et blocage dans l'API
- [ ] Tests du verrouillage

### 4. Récapitulation
- [ ] Entrées, sorties, solde
- [ ] Tests sur de vraies pages du cahier

### 5. Tableau de bord et historique
- [ ] Cartes, courbe, derniers mouvements, filtre de période
- [ ] Calendrier et liste des journées
- [ ] Comparaison entre journées

### 6. Exports
- [ ] Impression, PDF, Excel

### 7. Assistant IA
- [ ] Page de discussion
- [ ] Outils en lecture seule
- [ ] Essais sur des questions réelles

### 8. Recette et mise en ligne
- [ ] Essais avec l'utilisateur et corrections
- [ ] Déploiement et sauvegarde de la base

## Dépendances

- La phase 4 attend les règles de calcul (phase 0).
- La phase 7 attend l'accord du manager sur les données.
- L'application mobile sera planifiée après la mise en ligne.
