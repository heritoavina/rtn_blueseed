# Techno et architecture

## Pile technique proposée

| Couche | Choix | Raison |
|---|---|---|
| Interface | Quasar 2 (Vue 3, TypeScript, Vite) | Un seul code pour le web puis le mobile |
| État | Pinia | Standard avec Vue 3 |
| API | NestJS (TypeScript) | Même langage que l'interface, structure claire |
| Accès aux données | Prisma | Schéma et migrations simples |
| Base de données | PostgreSQL 17 (Docker) | Fiable pour des montants et des contraintes |
| Mobile (plus tard) | Quasar + Capacitor | Réutilise l'interface web |
| Tests | Vitest (interface), Jest (API) | Outils habituels de chaque partie |

Quasar est confirmé par le besoin (à vérifier avec le manager). Le reste est une proposition à valider.

## Vue d'ensemble

```
Quasar (web, puis mobile)  ──HTTPS / JSON──>  API NestJS  ──>  PostgreSQL
```

Les règles métier (totaux, solde, verrouillage) sont dans l'API, pour que le web et le mobile donnent les mêmes résultats.

## Organisation du dépôt

```
rtn_blueseed/
├── apps/
│   ├── web/            # Quasar
│   │   └── src/{pages,components,stores,services}
│   └── api/            # NestJS
│       ├── src/{auth,journals,categories,operations,reports}
│       └── prisma/
├── docs/
└── docker-compose.yml  # PostgreSQL
```

## Modèle de données

| Table | Champs principaux |
|---|---|
| `users` | id, nom, identifiant, mot de passe haché |
| `journals` | id, date (unique), statut (`draft` / `validated`), validé le, validé par |
| `categories` | id, nom, ordre, incidence (`in` / `out` / `neutral` / à définir) |
| `operations` | id, journal, catégorie, libellé, montant, observation, créé le, modifié le |

Les montants sont des entiers en Ariary (`BIGINT`), jamais des nombres à virgule flottante.

## API

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/auth/login` | Connexion |
| GET / POST | `/journals` | Historique, création d'une journée |
| GET | `/journals/:id` | Journée avec ses opérations |
| POST | `/journals/:id/operations` | Ajouter une opération |
| PATCH / DELETE | `/operations/:id` | Modifier, supprimer |
| POST | `/journals/:id/validate` | Valider (définitif) |
| GET | `/journals/:id/summary` | Récapitulation |

Toute écriture sur une journée validée est refusée par l'API (HTTP 409).

## Assistant IA

L'API NestJS relie la discussion à Claude et lui donne des outils en lecture seule. Voir [ASSISTANT_IA.md](ASSISTANT_IA.md).

## Calendrier

Le composant `QDate` de Quasar affiche le calendrier et marque les dates qui ont une journée (couleur différente pour brouillon et validée). Un clic ouvre la journée ; validée, elle est en lecture seule.

L'API fournit les dates d'un mois avec `GET /journals?month=2026-12`.

## Points à décider

- **Hors ligne :** la saisie doit-elle marcher sans Internet ? Si oui, il faut prévoir la synchronisation dès le départ.
- **Utilisateurs :** un seul ou plusieurs, avec des rôles ?
- **Hébergement :** serveur de l'entreprise ou hébergeur en ligne ?
