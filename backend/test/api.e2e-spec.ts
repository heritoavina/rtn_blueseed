import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { seedTestDatabase, TEST_PASSWORD } from '../prisma/seed.js';
import { AppModule } from '../src/app/app-module.js';
import { configureApp } from '../src/app/configure-app.js';
import { db } from '../src/services/prisma-service.js';

const operation = {
  categoryId: 'vente-tsena',
  label: 'Vente',
  amount: 3_000_000_000,
  direction: 'in',
  note: '',
};

describe('API', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());
  const login = async (username: string, password = TEST_PASSWORD) => {
    const r = await http()
      .post('/api/auth/login')
      .send({ username, password })
      .expect(200);
    return r.headers['set-cookie'] as unknown as string[];
  };

  beforeAll(async () => {
    await seedTestDatabase();
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    await db.close();
  });

  it('refuse sans session', async () => {
    await http().get('/api/journals/today').expect(401);
  });

  it('donne les rubriques préconfigurées dans l’ordre du menu', async () => {
    const { body } = await http()
      .get('/api/categories')
      .set('Cookie', await login('agent'))
      .expect(200);
    expect(body).toHaveLength(11);
    expect(body[0]).toEqual({
      id: 'vente-tsena',
      name: 'Vente Tsena',
      defaultDirection: 'in',
    });
  });

  it('impose l’étiquette de cinq rubriques et laisse le choix pour les autres', async () => {
    const { body } = await http()
      .get('/api/categories')
      .set('Cookie', await login('agent'))
      .expect(200);
    const directions = Object.fromEntries(
      (body as { id: string; defaultDirection: string | null }[]).map((c) => [
        c.id,
        c.defaultDirection,
      ]),
    );
    expect(directions).toEqual({
      'vente-tsena': 'in',
      depenses: 'out',
      'vente-gros-paye': 'in',
      'vola-autre': null,
      mvola: null,
      'vente-gros-livre': 'in',
      transfer: null,
      'achat-tsena': null,
      'non-livre': null,
      arrivage: null,
      'paye-taloha': 'in',
    });
  });

  it('interdit la saisie au développeur et les comptes à l’agent', async () => {
    await http()
      .post('/api/journals')
      .set('Cookie', await login('dev'))
      .expect(403);
    await http()
      .get('/api/users')
      .set('Cookie', await login('agent'))
      .expect(403);
  });

  it('accepte des créations simultanées de la journée', async () => {
    const cookie = await login('agent');
    const results = await Promise.all(
      [1, 2, 3, 4, 5].map(() =>
        http().post('/api/journals').set('Cookie', cookie),
      ),
    );
    expect(results.map((r) => r.status)).toEqual([201, 201, 201, 201, 201]);
  });

  it('saisit, modifie, valide, puis refuse toute écriture', async () => {
    const cookie = await login('agent');
    const { body: journal } = await http()
      .post('/api/journals')
      .set('Cookie', cookie)
      .expect(201);
    const url = `/api/journals/${journal.date}/operations`;

    await http()
      .post(url)
      .set('Cookie', cookie)
      .send({ ...operation, amount: -1 })
      .expect(400);
    await http()
      .post(url)
      .set('Cookie', cookie)
      .send({ ...operation, categoryId: 'inconnue' })
      .expect(400);
    const added = await http()
      .post(url)
      .set('Cookie', cookie)
      .send(operation)
      .expect(201);
    // Vente Tsena est toujours une entrée ; Mvola laisse le choix.
    await http()
      .post(url)
      .set('Cookie', cookie)
      .send({ ...operation, direction: 'out' })
      .expect(400);
    const id = added.body.operations[0].id;
    const updated = await http()
      .put(`${url}/${id}`)
      .set('Cookie', cookie)
      .send({ ...operation, categoryId: 'mvola', direction: 'out' })
      .expect(200);
    expect(updated.body.totals).toEqual({
      income: 0,
      expense: 3_000_000_000,
      balance: -3_000_000_000,
    });
    await http().delete(`${url}/999999`).set('Cookie', cookie).expect(404);

    const validated = await http()
      .post(`/api/journals/${journal.date}/validation`)
      .set('Cookie', cookie)
      .expect(201);
    expect(validated.body.status).toBe('validated');
    await http().post(url).set('Cookie', cookie).send(operation).expect(409);
    await http().delete(`${url}/${id}`).set('Cookie', cookie).expect(409);
    await http()
      .post('/api/journals/2020-01-01/validation')
      .set('Cookie', cookie)
      .expect(409);
  });

  it('impose de changer le mot de passe provisoire, puis désactive le compte', async () => {
    const admin = await login('admin');
    await http()
      .post('/api/users')
      .set('Cookie', admin)
      .send({ username: 'chef', role: 'admin' })
      .expect(403);
    const { body } = await http()
      .post('/api/users')
      .set('Cookie', admin)
      .send({ username: 'nouveau', role: 'agent' })
      .expect(201);

    const cookie = await login('nouveau', body.temporaryPassword);
    await http().get('/api/journals/today').set('Cookie', cookie).expect(403);
    await http()
      .post('/api/auth/password')
      .set('Cookie', cookie)
      .send({
        oldPassword: body.temporaryPassword,
        newPassword: 'un-nouveau-secret',
      })
      .expect(204);
    await http().get('/api/journals/today').set('Cookie', cookie).expect(200);

    await http()
      .patch(`/api/users/${body.id}`)
      .set('Cookie', admin)
      .send({ isActive: false })
      .expect(204);
    await http().get('/api/journals/today').set('Cookie', cookie).expect(401);
  });

  it('bloque après cinq échecs', async () => {
    const attempt = (password: string) =>
      http()
        .post('/api/auth/login')
        .send({ username: 'dev', password })
        .expect(401);
    for (let i = 0; i < 5; i++) await attempt('faux');
    const r = await attempt(TEST_PASSWORD);
    expect(r.body.message).toContain('bloqué');
  });

  it('ferme les autres sessions au changement de mot de passe', async () => {
    const other = await login('agent');
    const current = await login('agent');
    await http()
      .post('/api/auth/password')
      .set('Cookie', current)
      .send({ oldPassword: TEST_PASSWORD, newPassword: 'un-autre-secret' })
      .expect(204);
    await http().get('/api/auth/me').set('Cookie', current).expect(200);
    await http().get('/api/auth/me').set('Cookie', other).expect(401);
  });

  it('bloque aussi des essais simultanés', async () => {
    const attempt = (password: string) =>
      http().post('/api/auth/login').send({ username: 'admin', password });
    await Promise.all(Array.from({ length: 12 }, () => attempt('faux')));
    const r = await attempt(TEST_PASSWORD).expect(401);
    expect(r.body.message).toContain('bloqué');
  });
});
