---
title: Mise en ligne
when: pour installer, mettre à jour, sauvegarder ou restaurer le site en ligne
tags: [déploiement, production, https, sauvegarde, restauration, serveur, domaine]
covers: [docker-compose.prod.yml, docker/production/**, .env.prod.example]
reviewed: 2026-12-30
---

# Mise en ligne

État : fichiers prêts. Rien n'est publié : l'hébergeur et le nom de domaine restent à choisir.

Quatre services : PostgreSQL (jamais joignable d'Internet), `api`, `web` (Caddy : site et HTTPS automatique), `sauvegarde`. n8n n'est pas mis en ligne.

## Il faut
Un serveur Linux avec Docker, 2 Go de mémoire, les ports 80 et 443 ouverts, et un nom de domaine qui pointe vers lui.

## Installer
```bash
cp .env.prod.example .env.prod     # remplir DOMAINE et POSTGRES_PASSWORD
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build
docker compose --env-file .env.prod -f docker-compose.prod.yml exec api node dist/scripts/create-developer.js <identifiant>
```
La dernière commande crée le premier compte et affiche son mot de passe provisoire. Il crée ensuite l'admin dans « Utilisateurs ». Ne pas copier la base locale : ses mots de passe sont faibles.

Au démarrage, `api` applique les migrations et installe les rubriques.

## Mettre à jour
Lancer d'abord une sauvegarde, récupérer le code, puis relancer la commande `up -d --build`.

## Sauvegarder
Chaque jour, `sauvegarde` copie la base dans `sauvegardes/`, la restaure dans une base d'essai, et ne garde que les copies restaurées avec succès, 30 jours.
```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml logs sauvegarde
docker compose --env-file .env.prod -f docker-compose.prod.yml exec sauvegarde sh /sauvegarde.sh maintenant
```
Ces copies sont sur le même serveur : en recopier régulièrement une ailleurs.

## Restaurer
Remplace toutes les données par celles de la copie.
```bash
C="docker compose --env-file .env.prod -f docker-compose.prod.yml"
$C stop api
$C exec sauvegarde pg_restore --clean --if-exists --single-transaction -d rtn /sauvegardes/<fichier>.dump
$C start api
```

## Protections
Cookie de session réservé à HTTPS, écritures venues d'un autre site refusées (`Sec-Fetch-Site`, `backend/src/app/configure-app.ts`), site interdit en cadre.

## Voir aussi
- [Infra locale](infra.md)
- [Commandes](commandes.md)
- [Plan A](plans/a-application.md)
