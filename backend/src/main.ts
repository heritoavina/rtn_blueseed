import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app-module.js';
import { configureApp } from './app/configure-app.js';

const app = await NestFactory.create(AppModule);
configureApp(app);
// Écoute locale par défaut : l'accès externe passera par un proxy HTTPS.
await app.listen(
  process.env['PORT'] ?? 3000,
  process.env['HOST'] ?? '127.0.0.1',
);
