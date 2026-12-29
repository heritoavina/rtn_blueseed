# Assistant IA (Claude)

Une discussion intégrée à l'application pour interroger les comptes en français (ou en malgache, à tester).

## Ce qu'il peut faire

| Demande | Exemple | Source |
|---|---|---|
| Comprendre une journée | « Que s'est-il passé le 29/12 ? » | Opérations de la journée |
| Comparer des périodes | « Pourquoi les dépenses ont augmenté cette semaine ? » | Historique |
| Vérifier les calculs | « Le solde d'hier est-il juste ? » | Recalcul fait par l'API |
| Repérer des anomalies | Doublons, montants inhabituels, jours manquants | Contrôles faits par l'API |
| Questions sur l'entreprise | Signification des rubriques, procédures | Documents fournis par l'entreprise |

## Règles

- **Lecture seule :** l'assistant ne crée, ne modifie, ne supprime et ne valide rien.
- **Les calculs viennent du code :** l'API calcule les totaux et les écarts, l'assistant les explique. Il ne recalcule pas de tête.
- **Sources visibles :** chaque réponse indique les dates et opérations utilisées.
- **Limites :** il ne connaît que les données et documents qu'on lui donne. Il signale des anomalies dans les comptes, mais ne remplace pas un audit de sécurité de l'application.
- **Droits :** il n'accède qu'à ce que l'utilisateur connecté a le droit de voir.

## Architecture proposée

```
Discussion (Quasar) ──> API NestJS ──> Claude (Managed Agents)
                            │  ^                │
                            │  └── demande d'outil
                            └──> PostgreSQL (lecture seule)
```

- **Claude Managed Agents** (bêta) : Anthropic exécute la boucle de l'agent ; nos outils s'exécutent dans l'API NestJS.
- **Modèle :** `claude-opus-5-6`.
- **SDK :** `@anthropic-ai/sdk` (TypeScript), côté serveur uniquement. La clé API n'est jamais dans Quasar.
- **Accès web et outils intégrés :** désactivés.

Outils prévus :

| Outil | Rôle |
|---|---|
| `get_journal(date)` | Opérations et statut d'une journée |
| `get_summary(from, to)` | Totaux par rubrique sur une période |
| `search_operations(critères)` | Recherche par libellé, rubrique, montant |
| `check_journal(date)` | Recalcul et contrôles de cohérence |
| `search_company_docs(question)` | Recherche dans les documents de l'entreprise |

## À valider avant de développer

- **Confidentialité :** les données consultées sont envoyées à Anthropic. Le manager doit l'accepter.
- **Conservation :** Managed Agents garde l'historique des sessions jusqu'à suppression, et le modèle exige une conservation des données de 30 jours. Si c'est refusé, il faudra revoir ce choix.
- **Coût :** facturation à l'usage sur un compte Claude Console (distinct d'un abonnement claude.ai). Jetons : 4 $ / million en entrée, 20 $ / million en sortie, plus la durée d'exécution des sessions. Fixer un budget.
- **Alternative :** l'API Messages, avec la boucle d'agent hébergée dans NestJS.
- **Documents de l'entreprise :** lesquels fournir, et qui les met à jour ?
