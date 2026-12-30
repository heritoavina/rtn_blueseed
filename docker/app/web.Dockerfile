FROM node:24-alpine AS build
WORKDIR /app
COPY frontend/ ./
RUN npm ci && npx quasar build

FROM nginx:alpine
COPY docker/app/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/spa /usr/share/nginx/html
