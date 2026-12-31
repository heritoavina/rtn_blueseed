# rtn_blueseed

Livre de comptes journalier en Ariary, reproduction d'un cahier tenu à la main (ni stock ni comptabilité).
Site web : front Quasar, back NestJS + Prisma + PostgreSQL, n8n à part. Code en anglais, interface en français.
Mêmes noms de domaine dans le front, le back et la base.

## Règles permanentes

Pour chaque demande, sans qu'on te le rappelle :
- consulte la [carte des fonctionnalités](docs/carte-fonctionnalites.md) avant de coder et évite les doublons ;
- pour un bug : reproduis-le par un test, puis corrige la cause ;
- vérifie le parcours concerné dans Chrome, avec des données de test ;
- relance tous les tests et `carte:check` ;
- mets la carte à jour dans le même commit ;
- demande avant de supprimer ou fusionner une fonctionnalité, ou de modifier les données ou le schéma ;
- avant toute écriture, vérifie que la base et les services sont ceux de test ;
- avant de modifier le scénario n8n, récupère la version en place dans n8n et pars d’elle, sans l’écraser ([infra](docs/infra.md#scénario-n8n)) ;
- aucun push, merge, reset --hard ni réécriture d'historique sans ma demande ;
- après 3 essais ratés sur un bug, arrête et explique ce que tu as appris ;
- n'affaiblis et ne supprime aucun test pour le faire passer ; seul un bug consigné et non corrigé peut être marqué « échec attendu » ;
- n'invente aucune règle de calcul métier : elles ne sont pas toutes confirmées.

Seuls `carte:check` (au commit), les tests (au push) et le contrôle des docs sont vérifiés automatiquement.

## Tu fais X → lis tel fichier

| Tu fais | Lis |
|---|---|
| Lancer, tester, construire | [commandes](docs/commandes.md) |
| Ajouter un domaine, une page, un rôle | [architecture](docs/architecture.md) |
| Toucher au serveur, à la base, à la connexion | [backend](docs/backend.md) |
| Toucher aux écrans | [frontend](docs/frontend.md), [design](docs/DESIGN.md) |
| Kiri, PostgreSQL, n8n | [infra](docs/infra.md) |
| Mettre en ligne, sauvegarder, restaurer | [mise en ligne](docs/deploiement.md) |
| Accéder au serveur de démo, utiliser Docker là-bas | [serveur de démo](docs/deploiement-demo.md) |
| Comprendre le besoin | [README](README.md), [design](docs/DESIGN.md), [assistant IA](docs/ASSISTANT_IA.md) |
| Nom, couleurs, logo | [marque](docs/brand.md) |
| Construire la suite | [plan 0](docs/plans/0-socle-commun.md), [application](docs/plans/a-application.md), [assistant](docs/plans/b-assistant.md), [besoins de l’assistant](docs/plans/c-assistant-besoins.md) |
| Savoir ce qui est décidé ou en attente | [questions](docs/questions.md) |
| Connaître les bugs et l'avancement | [journal](docs/journal-stabilisation.md) |

Chercher un doc : `node tools/docs-graph.mjs find <mots>`.

## Mise à jour des docs

Toute modification de code est suivie, dans la même tâche, de la mise à jour du doc qui la couvre (champ `covers`) et de sa date `reviewed`. Relis le code couvert et corrige le doc : ne change pas seulement la date. Un nouveau sujet = un nouveau doc relié depuis cette carte. Termine par `node tools/docs-graph.mjs check && node tools/docs-graph.mjs stale`.
