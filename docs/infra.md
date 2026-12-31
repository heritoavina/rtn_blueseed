---
title: Infrastructure locale
when: pour démarrer PostgreSQL ou n8n, ou toucher aux conteneurs
tags: [kiri, docker, postgres, n8n, conteneurs, environnement]
covers: [docker-compose.yml, docker/**, .env.example, n8n/**]
reviewed: 2026-12-31
---

# Infrastructure locale

État : application, PostgreSQL et n8n dans le compose `rtn_blueseed`, en local, sur une base de démo (données fictives). Le scénario du dépôt est branché sur Claude. Mise en ligne : voir [mise en ligne](deploiement.md).

- Kiri remplace Docker. À la racine, `.env` d'après `.env.example`, puis `kiri compose up -d` (ou `kiri compose up -d postgres`).
- PostgreSQL 17 sur `127.0.0.1:5432`, base `rtn`.
- n8n sur http://127.0.0.1:5678, avec sa propre base `n8n` : son compte ne peut pas se connecter à `rtn`. Cet isolement est posé par `docker/postgres/init-n8n.sh`, joué seulement à la création du volume.
- Le premier démarrage de n8n prend plusieurs minutes (création des tables).
- Ne pas toucher aux conteneurs des autres projets.

## Application (démo)
- Adresse : http://localhost:8095, comptes `admin`, `agent`, `dev` (mot de passe de test, `backend/prisma/seed.ts`).
- Base `rtn_demo_test`, à créer une fois (`CREATE DATABASE rtn_demo_test`), puis `TEST_DB=rtn_demo_test npm run db:test:init --prefix backend` et `TEST_DB=rtn_demo_test npm run db:test:demo --prefix backend`. Les tests ne la touchent pas.
- Après une modification : `kiri compose up -d --build`.
- Dans `.env` : `ASSISTANT_WEBHOOK_URL=http://n8n:5678/webhook/rtn-assistant` et `ASSISTANT_WEBHOOK_SECRET`.

## Scénario n8n

**Règle : la version de n8n fait foi. Ne jamais importer sans l'avoir d'abord lue.**
1. Récupérer la version en place : `docker compose exec -T n8n n8n export:workflow --id=rtnAssistant0001 --output=/tmp/actuel.json`, puis `docker compose cp n8n:/tmp/actuel.json <dossier temporaire>`.
2. La comparer à `n8n/assistant.json` : nœuds, réglages, liens, positions, publié ou non.
3. Reporter dans `n8n/generer.py` tout changement fait à l'écran, puis seulement ajouter la modification voulue. En cas de conflit, demander.
4. Importer, publier, redémarrer. Garder la copie de l'étape 1 pour revenir en arrière.

- `n8n/assistant.json`, produit par `python3 n8n/generer.py` ; aucun secret dedans.
- Import : `n8n import:workflow`, puis `n8n publish:workflow --id=rtnAssistant0001` et redémarrage de n8n. Un nouvel import écrase les réglages faits à l'écran.
- Trois identifiants dans n8n : « secret du serveur » (déjà rempli), « clé Claude » et « autre IA (compatible OpenAI) » à remplir.

## Relais OpenCode Go (démo locale seulement)
- Facultatif : le scénario du dépôt utilise Claude ; pour ce relais, relier « Autre IA » à la place dans n8n.
- Service `relais-ia` (`docker/relais-ia/nginx.conf`) : ajoute l'en-tête `x-opencode-session` exigé par OpenCode Go. Non publié sur la machine.
- Adresse à mettre dans n8n : `http://relais-ia:4000/openai/v1`, modèle `deepseek-v4.1-flash`, clé OpenCode Go.
- Limites : OpenCode Go est prévu pour des agents de programmation ([page](https://opencode.ai/docs/console/go/)), pas pour cet usage : le compte peut être limité. Ne pas utiliser avec de vraies données ni en production.

## Voir aussi
- [Commandes](commandes.md)
- [Backend](backend.md)
