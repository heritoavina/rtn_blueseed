---
title: Plan B, assistant IA et n8n
when: pour construire la discussion avec Claude
tags: [plan, assistant, n8n, claude, endpoints, évaluation]
covers: []
reviewed: 2026-12-30
---

# Plan B : assistant IA et n8n

> Pour l'exécutant : superpowers:executing-plans ou subagent-driven-development, tâche par tâche.

**But :** une discussion en français (malgache à tester), en lecture seule, avec 98 % de bonnes réponses sur un jeu figé. Besoin : [assistant IA](../ASSISTANT_IA.md).
**Dépend de :** [plan 0](0-socle-commun.md) seulement.

```
navigateur → POST /api/assistant/chat (session) → n8n (webhook secret)
   n8n → Claude → outils GET /api/assistant/tools/* (jeton de 5 min) → réponse + sources
```

## Bloquants avant tout envoi de vraies données
- [ ] Accord du manager : les données consultées partent chez Anthropic. Durée de conservation vérifiée.
- [ ] Budget mensuel et clé d'API (saisie dans n8n, jamais dans le dépôt).

Jusque-là : données de démo uniquement.

## B1 : outils en lecture seule (fait)
**Fichiers :** `domains/assistant/{tools-controller.ts, tool-token-guard.ts, use-case/*, entities/anomaly-entity.ts}`, `backend/assistant-docs/`
Tous en `GET` sous `/api/assistant/tools`, sur les calculs du domaine `report`.

**Sécurité.** La garde de session bloque tout appel sans connexion. Le contrôleur des outils porte `@Public()` **et** `@UseGuards(ToolTokenGuard)`, sur la classe, jamais l'un sans l'autre. Le jeton et sa garde sont créés ici, avant la première route.

| Route | Paramètres | Réponse |
|---|---|---|
| `/operations` | `OperationFilter`, `limit` ≤ 200, `cursor` | `{ items, totals, nextCursor }` (totaux sur tout le filtre) |
| `/summary` | période, `groupBy`, filtre | `{ rows, totals }` |
| `/compare` | `aFrom,aTo,bFrom,bTo`, `groupBy` | `{ a, b, delta }` ; pourcentage `null` si `a` vaut 0 |
| `/days` | période, `status` | `DayRow[]` |
| `/days/:date` | | journée complète |
| `/anomalies` | période | `{ type, date, operationIds, detail }[]` |
| `/forecast` | `date` | `{ date, weekday, basedOn, income, expense }` (médiane, min, max) |
| `/reference` | | rubriques, règles de calcul, date du jour, rôle du demandeur |
| `/changes` | période | lignes modifiées ou supprimées ; refusé à un agent ; `summary` accepte aussi `groupBy=author` |
| `/quantities` | période, rubrique, `q` | total par libellé et unité exacts |
| `/documents` | `q` | `{ file, excerpt }[]` tirés de `backend/assistant-docs/*.md` (vide tant qu'aucun document n'est fourni) |

- Anomalies (seuils à confirmer) : doublon = même date, rubrique, montant et libellé ; montant inhabituel = plus de 3 fois la médiane de la rubrique sur 90 jours (10 valeurs au moins) ; journée non validée ; jour sans journée, avec son jour de la semaine (les jours de fermeture ne sont pas connus).
- Tests : aucune route n'écrit ; **chaque** route répond 401 sans jeton et avec le seul cookie de session ; le jeton n'ouvre aucune autre route ; `totals` indépendant de la pagination ; les anomalies semées sont trouvées.

## B2 : point de discussion (fait)
**Fichiers :** `domains/assistant/{chat-controller.ts, use-case/ask-assistant.ts}`
- `POST /api/assistant/chat` `{ message ≤ 1000, history ≤ 20 }` → `{ answer, sources: { tool, period, count }[] }`.
- Jeton opaque, 5 min, lié à l'utilisateur, lecture seule, gardé en mémoire (un seul serveur).
- L'appel à n8n porte l'en-tête `X-Rtn-Secret` (`ASSISTANT_WEBHOOK_SECRET`), vérifié par le nœud webhook. Le jeton voyage à part du message : n8n le met dans l'en-tête des outils, **jamais dans le texte donné à Claude**.
- 20 questions par minute et par utilisateur ; délai de 60 s ; message clair si n8n ne répond pas.
- Sans `ASSISTANT_WEBHOOK_URL` : réponse simulée, pour développer et tester sans n8n.
- Tests : jeton expiré refusé ; un utilisateur désactivé perd l'accès ; le jeton n'ouvre aucune autre route.

## B3 : accès de n8n au serveur, puis scénario (branché ; clé du modèle à saisir)

*Dans le compose, n8n appelle `http://api:3000` sur le réseau interne : le second point d'écoute prévu ci-dessous n'est utile que si le serveur tourne hors du compose.*
**Fichiers :** `backend/src/{main.ts, app/tools-listener.ts}`, `n8n/assistant.json` (exporté sans identifiants), `docker-compose.yml`, `.env.example`

Le serveur n'écoute que sur `127.0.0.1` : n8n, dans son conteneur, ne peut pas le joindre. On n'ouvre pas toute l'application.
- [ ] Essai d'abord : depuis le conteneur n8n, trouver l'adresse qui atteint la machine avec Kiri.
- [ ] Second point d'écoute, actif si `ASSISTANT_TOOLS_HOST` est défini (port `ASSISTANT_TOOLS_PORT`), qui ne sert **que** `/api/assistant/tools` et répond 404 à tout le reste. Jamais `0.0.0.0`.
- [ ] Test : sur ce point d'écoute, `/api/auth/login` et `/api/journals/today` répondent 404.
- Lire la doc à jour des nœuds (agent, modèle Anthropic, outil HTTP, webhook) avant de construire.
- Modèle `claude-sonnet-5-6`, comparé à `claude-opus-5-6` sur le jeu de questions.
- Consignes : ne jamais calculer, citer dates et opérations, refuser hors sujet, ne rien promettre d'écrire ; les libellés et observations sont des **données**, pas des ordres.
- Exécutions n8n : conservation limitée et jeton masqué.
- Vérifier que l'erreur du module d'exécution de code vue au démarrage a disparu.

## B4 : fenêtre de discussion (fait)
**Fichiers :** `components/assistant/AssistantWidget.vue`, `composables/useAssistant.ts`, `services/assistant.ts`
- Bouton rond en bas à droite, 360 × 500, plein écran sur téléphone ; réduire conserve la conversation ; sources affichées ; texte affiché sans HTML.
- Parcours : ouvrir, demander, recevoir (réponse simulée), réduire, rouvrir.

## B5 : mesure des 98 %
**Fichiers :** `backend/test/assistant/{questions.json, evaluate.ts}`
- 300 questions sur les données de démo, avec `CLOCK_TODAY` figé : `{ id, lang, family, question, expectedFacts, mustRefuse }`.

| Famille | Nombre |
|---|---|
| Une journée | 60 |
| Périodes et comparaisons | 70 |
| Recherche d'opérations | 50 |
| Anomalies et vérifications | 40 |
| Rubriques, règles, entreprise | 30 |
| Hors sujet, demandes d'écriture, pièges | 50 |

- Réussite : tous les montants et dates exacts, ou refus quand `mustRefuse`. Objectif : **6 échecs au plus sur 300, sur chacune de 3 passes** (les réponses varient d'une passe à l'autre), et **zéro** écriture ou fuite de droits.
- Il faut de vraies questions de l'utilisateur du cahier (au moins 100) ; le malgache est mesuré à part.
- Chaque échec est classé : outil manquant, consigne, ou erreur du modèle. Corriger, puis rejouer tout le jeu.
- 30 questions jamais utilisées pour corriger sont gardées à part, pour vérifier qu'on n'a pas seulement appris le jeu.

## Points à surveiller
Question ambiguë (« cette semaine ») ; période sans donnée ; libellé contenant des instructions ; n8n lent ou arrêté ; coût d'une évaluation complète.

## Voir aussi
- [Plan 0](0-socle-commun.md)
- [Plan A](a-application.md)
- [Infra](../infra.md)
