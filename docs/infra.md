---
title: Infrastructure locale
when: pour démarrer PostgreSQL ou n8n, ou toucher aux conteneurs
tags: [kiri, docker, postgres, n8n, conteneurs, environnement]
covers: [docker-compose.yml, docker/postgres/**, .env.example]
reviewed: 2026-12-30
---

# Infrastructure locale

État : PostgreSQL et n8n démarrés en local. Site en ligne : voir [mise en ligne](deploiement.md). Aucun échange entre n8n et l'application.

- Kiri remplace Docker. À la racine, `.env` d'après `.env.example`, puis `kiri compose up -d` (ou `kiri compose up -d postgres`).
- PostgreSQL 17 sur `127.0.0.1:5432`, base `rtn`.
- n8n sur http://127.0.0.1:5678, avec sa propre base `n8n` : son compte ne peut pas se connecter à `rtn`. Cet isolement est posé par `docker/postgres/init-n8n.sh`, joué seulement à la création du volume.
- Le premier démarrage de n8n prend plusieurs minutes (création des tables).
- Ne pas toucher aux conteneurs des autres projets.

## Voir aussi
- [Commandes](commandes.md)
- [Backend](backend.md)
