FROM node:24-alpine
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci
COPY backend/ ./
RUN npm run contract:emit && npm run build
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
USER node
CMD ["node", "dist/main"]
