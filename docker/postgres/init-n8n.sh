#!/bin/sh
# Base séparée pour n8n : son compte n'a pas accès aux données de l'application.
set -e
psql -v ON_ERROR_STOP=1 -v pw="$N8N_DB_PASSWORD" -U "$POSTGRES_USER" -d "$POSTGRES_DB" <<SQL
CREATE USER n8n WITH PASSWORD :'pw';
CREATE DATABASE n8n OWNER n8n;
REVOKE CONNECT ON DATABASE rtn FROM PUBLIC;
SQL
