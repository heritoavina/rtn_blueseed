# Site compilé, servi par Caddy (HTTPS automatique).
FROM node:26-alpine AS build
WORKDIR /app
COPY frontend/ ./
RUN npm ci --fetch-retries 6 --no-audit --no-fund && npm run build

FROM caddy:2-alpine
COPY docker/production/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist/spa /srv
