---
title: Plan 0, socle commun
when: avant de commencer le plan A ou le plan B
tags: [plan, contrat, rapport, parallèle, tests]
covers: []
reviewed: 2026-12-30
---

# Plan 0 : socle commun

> Pour l'exécutant : superpowers:executing-plans ou subagent-driven-development, tâche par tâche.

**But :** tout ce que les deux plans partagent, pour qu'ils avancent ensuite sans se toucher.
État : tâches 0.1 à 0.3 faites.

## Règles valables pour les trois plans
- Code en anglais, interface en français, organisation par domaine ([architecture](../architecture.md)).
- Test d'abord. Aucun test affaibli. Données de test uniquement.
- Montants entiers en Ariary. `balance = income − expense` ; `neutral` affiché, jamais compté.
- Fuseau `Indian/Antananarivo`, horloge du serveur.
- Aucune dépendance, aucun changement de schéma et aucun commit sans accord.

## Préalable (décision de l'utilisateur)
- [x] **Commit initial** sur `stabilisation/2026-12-29`. Sans lui, pas de branches parallèles.
- [ ] Après la tâche 0.3 : deux branches `feat/app` et `feat/assistant`, chacune dans son worktree.

## Tâche 0.1 : calculs de rapport (source unique)
**Fichiers :** `backend/src/domains/report/{report-module.ts, report-repository-prisma.ts, entities/report-entity.ts, entities/report-entity.spec.ts}`

**Produit :**
```ts
type Period = { from: string; to: string };            // AAAA-MM-JJ, bornes incluses
type Totals = { income: number; expense: number; neutral: number; balance: number; count: number };
type GroupBy = 'day' | 'week' | 'month' | 'category' | 'direction';
type OperationRow = Operation & { date: string; createdBy: string };
type DayRow = Totals & { date: string; status: JournalStatus; validatedAt: number | null; validatedBy: string | null };
type OperationFilter = Period & { categoryId?: string; direction?: Direction; min?: number; max?: number; q?: string };

checkPeriod(from: unknown, to: unknown): Period        // 400 jours au plus
sumTotals(ops: Operation[]): Totals
groupTotals(rows: OperationRow[], by: GroupBy): ({ key: string } & Totals)[]
ReportRepositoryPrisma.operations(filter: OperationFilter): Promise<OperationRow[]>
ReportRepositoryPrisma.days(period: Period, today: string): Promise<DayRow[]>
```
- [x] Tests : `neutral` hors du solde ; période vide donne des zéros ; `from > to` refusé ; semaine du lundi au dimanche ; `q` sans accents ni casse.
- [x] `computeTotals` du domaine `journal` s'appuie sur `sumTotals` (une seule règle).

## Tâche 0.2 : données de démo, date figée et bases séparées
**Fichiers :** `backend/prisma/seed.ts`, `backend/src/services/clock-service.ts`, `tools/avec-base-test.mjs`, `frontend/{playwright.config.ts, quasar.config.ts}`, `.env.example`
- [x] `seedDemoHistory(today: string)` : 90 jours reproductibles, journées validées et non validées, un doublon et un montant inhabituel connus. Base `_test` seulement.
- [x] `CLOCK_TODAY` (AAAA-MM-JJ) fige la date du jour, **seulement** si la base finit par `_test`. Sans cela, les réponses attendues de l'évaluation changent chaque jour.
- [x] `TEST_DB` (défaut `rtn_test`, suffixe `_test` obligatoire) et `TEST_PORT_API` / `TEST_PORT_WEB` (3000 / 9000), y compris la cible du proxy du front.
- [x] Vérification : les deux suites lancées en parallèle passent.

## Tâche 0.3 : points d'accroche
**Fichiers :** `backend/src/app/app-module.ts`, `backend/src/domains/assistant/assistant-module.ts` (vide), `frontend/src/layouts/AppLayout.vue`, `frontend/src/components/assistant/AssistantWidget.vue` (ne rend rien)
- [x] `ReportModule` et `AssistantModule` enregistrés ; le widget inséré une fois dans le cadre.
- [x] Tous les tests passent. Commit.

## Qui touche quoi ensuite
| Zone | Propriétaire |
|---|---|
| `domains/assistant`, `components/assistant`, `n8n/`, `docker-compose.yml` | plan B |
| `domains/report` | plan 0 ; ajouts par le plan A, sans changer les signatures |
| tout le reste du back et du front | plan A |
| `docs/carte-fonctionnalites.md` | chaque plan n'édite que sa section ; « Assistant » au plan B |
| `package.json`, `quasar.config.ts`, `.env.example` | préparés au plan 0 ; ensuite, ajouts en fin de fichier seulement |

## Voir aussi
- [Plan A, application](a-application.md)
- [Plan B, assistant](b-assistant.md)
