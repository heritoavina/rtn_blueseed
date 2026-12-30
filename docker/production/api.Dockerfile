# Serveur. Garde les outils de développement : la migration et les rubriques en ont besoin au démarrage.
FROM node:26-alpine
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --fetch-retries 6 --no-audit --no-fund
COPY backend/ ./
RUN npm run build && chown -R node:node /app
USER node
# DATABASE_URL vient de docker-compose.prod.yml. Une migration refusée arrête le démarrage.
CMD ["sh", "-c", "npx prisma db migrate --no-advance-ref && npm run db:seed && exec node dist/main"]
