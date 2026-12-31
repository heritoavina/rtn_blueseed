import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { seedTestDatabase, TEST_PASSWORD } from '../prisma/seed.js';
import { AppModule } from '../src/app/app-module.js';
import { configureApp } from '../src/app/configure-app.js';
import { db } from '../src/services/prisma-service.js';

describe('conversations avec l’assistant', () => {
  let app: INestApplication;

  // Le cookie est « Secure » : supertest ne le renvoie pas seul en http.
  const login = async (username: string) => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ username, password: TEST_PASSWORD })
      .expect(200);
    const cookie = response.headers['set-cookie'] as unknown as string[];
    const call =
      (method: 'get' | 'post' | 'patch' | 'delete') => (url: string) =>
        request(app.getHttpServer())[method](url).set('Cookie', cookie);
    return {
      get: call('get'),
      post: call('post'),
      patch: call('patch'),
      delete: call('delete'),
    };
  };

  beforeAll(async () => {
    await seedTestDatabase();
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
  }, 600_000);

  afterAll(async () => {
    await app?.close();
    await db.close();
  });

  it('garde les échanges, remplace au réessai et réserve chaque conversation à son auteur', async () => {
    const admin = await login('admin');
    const ask = (body: object) =>
      admin.post('/api/assistant/chat').send(body).expect(200);

    const { conversationId } = (await ask({ message: 'Ventes du marché ?' }))
      .body as {
      conversationId: number;
    };
    await ask({ message: 'Et hier ?', conversationId });
    await ask({ message: 'Et avant-hier ?', conversationId, replace: true });

    const messages = (
      await admin.get(`/api/assistant/conversations/${conversationId}`)
    ).body as {
      text: string;
    }[];
    expect(messages).toHaveLength(4);
    expect(messages[2]!.text).toBe('Et avant-hier ?');

    const url = `/api/assistant/conversations/${conversationId}`;
    await admin.patch(url).send({ title: ' ' }).expect(400);
    await admin.patch(url).send({ title: 'Marché' }).expect(204);
    const found = (await admin.get('/api/assistant/conversations?q=avant-hier'))
      .body as object[];
    expect(found).toMatchObject([{ id: conversationId, title: 'Marché' }]);
    expect(
      (await admin.get('/api/assistant/conversations?q=introuvable')).body,
    ).toEqual([]);

    const other = await login('dev');
    expect((await other.get('/api/assistant/conversations')).body).toEqual([]);
    await other.get(url).expect(404);
    await other.patch(url).send({ title: 'x' }).expect(404);
    await other.delete(url).expect(404);
    await other
      .post('/api/assistant/chat')
      .send({ message: 'a', conversationId })
      .expect(404);
    await request(app.getHttpServer()).get(url).expect(401);

    await admin.delete(url).expect(204);
    await admin.get(url).expect(404);
    expect(
      await db.orm.public.ChatMessage.where({ conversationId }).all(),
    ).toEqual([]);
  });
});
