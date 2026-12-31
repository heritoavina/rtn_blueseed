#!/bin/sh
# Redéploiement sur le serveur de démo : envoie le code commité, construit là-bas, relance.
# Voir docs/deploiement-demo.md. Usage : sh tools/deploy-demo.sh
set -eu
cd "$(dirname "$0")/.."
HOTE=gasyrug-demo
DOSSIER=rtn

git diff --quiet HEAD || { echo "Refus : des changements ne sont pas commités." >&2; exit 1; }
libre=$(ssh -o BatchMode=yes "$HOTE" 'df --output=avail -BG / | tail -1 | tr -dc 0-9')
[ "$libre" -ge 8 ] || { echo "Refus : ${libre} Go libres sur le serveur, il en faut 8." >&2; exit 1; }

# Sauvegarde datée de la base avant tout changement, 5 gardées.
ssh "$HOTE" "cd $DOSSIER && mkdir -p sauvegardes &&
  sudo docker compose -f docker-compose.demo.yml exec -T postgres pg_dump -U rtn -Fc rtn > sauvegardes/avant-\$(date +%F-%H%M).dump &&
  ls -t sauvegardes/avant-*.dump | tail -n +6 | xargs -r rm"

# git archive : seulement les fichiers suivis, donc aucun fichier de secrets.
git archive HEAD backend frontend docker docker-compose.demo.yml .dockerignore n8n/assistant.json |
  gzip | ssh "$HOTE" "rm -rf $DOSSIER/backend $DOSSIER/frontend && tar xzf - -C $DOSSIER"

ssh -o ServerAliveInterval=30 "$HOTE" "cd $DOSSIER && sudo docker compose -f docker-compose.demo.yml build api web &&
  sudo docker compose -f docker-compose.demo.yml up -d --no-build"
# Images remplacées et cache de plus d'une semaine. Jamais « system prune » ni les volumes : serveur partagé.
ssh "$HOTE" 'sudo docker image prune -f >/dev/null; sudo docker builder prune -f --filter until=168h >/dev/null; df -h / | tail -1'
