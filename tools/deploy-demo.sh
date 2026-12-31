#!/bin/sh
# Redéploiement sur le serveur de démo : construit ici, envoie les images, relance.
# Voir docs/deploiement-demo.md. Usage : sh tools/deploy-demo.sh
set -eu
cd "$(dirname "$0")/.."
HOTE=gasyrug-demo
DOSSIER=quincaflow

libre=$(ssh -o BatchMode=yes "$HOTE" 'df --output=avail -BG / | tail -1 | tr -dc 0-9')
[ "$libre" -ge 8 ] || { echo "Refus : ${libre} Go libres sur le serveur, il en faut 8." >&2; exit 1; }

# Des valeurs factices suffisent pour construire.
env POSTGRES_PASSWORD=x N8N_DB_PASSWORD=x N8N_ENCRYPTION_KEY=x ASSISTANT_WEBHOOK_SECRET=x \
  docker compose -f docker-compose.demo.yml build api web
docker save quincaflow_demo-api quincaflow_demo-web | gzip | ssh "$HOTE" 'gunzip | sudo docker load'
tar czf - docker-compose.demo.yml docker/postgres docker/demo n8n/assistant.json |
  ssh "$HOTE" "mkdir -p $DOSSIER && tar xzf - -C $DOSSIER"

ssh "$HOTE" "cd $DOSSIER && sudo docker compose -f docker-compose.demo.yml up -d --no-build"
# Images remplacées seulement. Jamais « system prune » ni les volumes : serveur partagé.
ssh "$HOTE" 'sudo docker image prune -f >/dev/null; df -h / | tail -1'
