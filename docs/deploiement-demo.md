---
title: Serveur de démo (Docker)
when: avant d'accéder au serveur de démo, d'y déployer ou d'y utiliser Docker
tags: [déploiement, démo, serveur, docker, ssh, nginx, n8n]
covers: [docker-compose.demo.yml, docker/demo/**, tools/deploy-demo.sh]
reviewed: 2026-12-31
---

# Serveur de démo

État : en ligne sur https://rtn.blueseed-business.com depuis le 2026-12-31 (données fictives). La clé Claude reste à saisir dans n8n.

## Accès
`ssh gasyrug-demo` (Ubuntu, `sudo` sans mot de passe). La clé reste dans `~/.ssh` : ne jamais la copier, l'afficher ni la mettre dans le dépôt. Espacer les connexions de quelques secondes.

Le serveur est **partagé** avec d'autres démos (nginx, PostgreSQL 18, ports 3001, 3002, 3306, 5432, 8010, 8069). 3,7 Go de mémoire, 38 Go de disque.

## Règles
1. Lire d'abord, annoncer chaque changement et attendre l'accord.
2. Ne toucher à aucun site, dossier, base ni service d'un autre projet.
3. Sauvegarde datée et retour arrière annoncé avant tout changement.
4. `sudo nginx -t` avant tout `reload`, puis vérifier que les autres sites répondent.
5. Construire sur le serveur : la construction dans Docker sur la machine locale reste bloquée (`nest build`). Aucun secret affiché ni commité.

## Docker sur ce serveur
- Toujours `sudo docker …`, depuis `~/rtn`, avec `-f docker-compose.demo.yml`.
- Ports publiés sur `127.0.0.1` seulement : Docker contourne le pare-feu.
- Disque : journaux limités à 3 × 10 Mo par conteneur, mémoire limitée par service. Après un déploiement, `docker image prune -f` et le cache de plus d'une semaine seulement. **Jamais** `system prune`, `volume prune` ni `down -v`.
- Contrôle : `sudo docker system df` et `df -h /`.

## Déployer
`sh tools/deploy-demo.sh` (code commité seulement) : refuse sous 8 Go libres, sauvegarde la base, envoie le code, construit, relance. Il ne touche pas au scénario n8n.

## Comptes
`admin`, `agent`, `dev` : mots de passe provisoires dans `~/rtn-demo-acces.txt` sur la machine du développeur. Ceux des tests sont publics : ne jamais les remettre en ligne.

## Site nginx
`/etc/nginx/sites-available/rtn.blueseed-business.com` (copie de `docker/demo/nginx.conf`, HTTPS ajouté par certbot, renouvelé automatiquement).

## Secrets
`~/rtn/.env` sur le serveur (droits 600), créé au premier déploiement : `POSTGRES_PASSWORD`, `N8N_DB_PASSWORD`, `N8N_ENCRYPTION_KEY`, `ASSISTANT_WEBHOOK_SECRET`. La clé Claude se saisit dans n8n, jamais ailleurs.

## n8n
https://n8n.blueseed-business.com (`docker/demo/nginx-n8n.conf`). Deux barrières : d'abord le mot de passe nginx (`/etc/nginx/n8n-demo.htpasswd`, copie dans `~/rtn-n8n-acces.txt` sur la machine du développeur), puis le compte n8n. Ne pas retirer la première tant que le compte propriétaire n'existe pas. `/webhook/` est fermé de l'extérieur : le serveur appelle n8n dans Docker. Avant tout import, lire la version en place ([infra](infra.md#scénario-n8n)).

## Retour arrière
`sudo docker compose -f docker-compose.demo.yml down` (les données restent), retirer le site nginx `rtn.blueseed-business.com` puis recharger. Désinstaller Docker : `sudo apt-get remove docker.io docker-compose-v2`.

## Voir aussi
- [Mise en ligne](deploiement.md)
- [Infra locale](infra.md)
