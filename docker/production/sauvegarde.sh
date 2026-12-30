#!/bin/sh
# Chaque jour : copie la base, puis la restaure dans une base d'essai pour prouver qu'elle est lisible.
set -eu
# Les comptes ne se lisent que par l'administrateur du serveur.
umask 077
essai=rtn_essai_restauration

sauvegarder() {
  nom="/sauvegardes/rtn-$(date +%Y-%m-%d-%H%M).dump"
  pg_dump -Fc -d rtn -f "$nom.partiel"
  dropdb --if-exists "$essai"
  createdb "$essai"
  pg_restore --exit-on-error -d "$essai" "$nom.partiel"
  lignes=$(psql -d "$essai" -Atc 'select count(*) from "Operation"')
  dropdb "$essai"
  # Le nom définitif n'est donné qu'à une copie restaurée avec succès.
  mv "$nom.partiel" "$nom"
  echo "Sauvegarde vérifiée : $nom ($lignes lignes)"
  find /sauvegardes -name 'rtn-*.dump' -mtime +30 -delete
}

if [ "${1:-}" = "maintenant" ]; then
  sauvegarder
  exit
fi
while true; do
  # « sh -e » dans un autre processus : un échec est signalé et retenté une heure après.
  if sh "$0" maintenant; then sleep 86400; else
    echo "ÉCHEC de la sauvegarde, nouvel essai dans une heure" >&2
    sleep 3600
  fi
done
