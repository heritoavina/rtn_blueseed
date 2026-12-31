import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { vi } from 'vitest';
import { DEMO_FACTS, demoHistory } from '../prisma/demo-history.js';
import { seedDemoHistory, TEST_PASSWORD } from '../prisma/seed.js';
import { AppModule } from '../src/app/app-module.js';
import { configureApp } from '../src/app/configure-app.js';
import { ToolTokenStore } from '../src/domains/assistant/tool-token-store.js';
import { sumTotals } from '../src/domains/report/entities/report-entity.js';
import { db } from '../src/services/prisma-service.js';

const today = '2026-12-30';
const period = 'from=2026-10-01&to=2026-12-30';
const ROUTES = [
  `operations?${period}`,
  `summary?${period}`,
  'compare?aFrom=2026-11-01&aTo=2026-11-30&bFrom=2026-12-01&bTo=2026-12-30',
  `days?${period}`,
  `days/${today}`,
  `anomalies?${period}`,
  'reference',
  'forecast?date=2026-12-31',
  'documents?q=livraison',
  `quantities?${period}`,
  `changes?${period}`,
].map((route) => `/api/assistant/tools/${route}`);

describe('outils de l’assistant', () => {
  let app: INestApplication;
  let token: string;
  let agentId: number;
  const http = () => request(app.getHttpServer());
  const get = (route: string) =>
    http()
      .get(`/api/assistant/tools/${route}`)
      .set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    vi.stubEnv('CLOCK_TODAY', today);
    await seedDemoHistory(today);
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
    agentId = (await db.orm.public.User.where({ username: 'agent' }).first())!
      .id;
    token = app.get(ToolTokenStore, { strict: false }).issue(agentId);
  }, 600_000);

  afterAll(async () => {
    vi.unstubAllEnvs();
    await app?.close();
    await db.close();
  });

  it('refuse chaque route sans jeton, même avec une session ouverte', async () => {
    const login = await http()
      .post('/api/auth/login')
      .send({ username: 'admin', password: TEST_PASSWORD })
      .expect(200);
    const cookie = login.headers['set-cookie'] as unknown as string[];
    for (const route of ROUTES) {
      await http().get(route).expect(401);
      await http().get(route).set('Cookie', cookie).expect(401);
      await http().get(route).set('Authorization', 'Bearer faux').expect(401);
      await http()
        .get(route)
        .set('Authorization', `Bearer ${token}`)
        // Les modifications sont refusées à un agent.
        .expect(route.includes('/changes?') ? 403 : 200);
    }
  });

  it('n’ouvre aucune autre route et n’écrit rien', async () => {
    const bearer = { Authorization: `Bearer ${token}` };
    await http().get('/api/journals/today').set(bearer).expect(401);
    await http().get('/api/users').set(bearer).expect(401);
    for (const route of ROUTES) {
      await http().post(route).set(bearer).expect(404);
      await http().delete(route).set(bearer).expect(404);
    }
  });

  it('pagine sans changer les totaux', async () => {
    const all = demoHistory(today).operations;
    const first = (await get(`operations?${period}&limit=2`).expect(200)).body;
    expect(first.items).toHaveLength(2);
    expect(first.totals).toEqual(sumTotals(all));
    const next = (
      await get(`operations?${period}&limit=2&cursor=${first.nextCursor}`)
    ).body;
    expect(next.items[0].id).not.toBe(first.items[0].id);
    expect(next.totals).toEqual(first.totals);
  });

  it('résume, compare et refuse un paramètre invalide', async () => {
    const summary = (await get(`summary?${period}&groupBy=category`)).body;
    expect(summary.rows).toHaveLength(6);
    const empty =
      'aFrom=2020-01-01&aTo=2020-01-31&bFrom=2026-12-01&bTo=2026-12-30';
    const { delta } = (await get(`compare?${empty}`)).body;
    expect(delta.income.percent).toBeNull();
    expect(delta.income.amount).toBeGreaterThan(0);
    for (const wrong of [
      'operations?from=2026-12-30&to=2026-12-01',
      `operations?${period}&limit=201`,
      `operations?${period}&categoryId=inconnue`,
      `operations?${period}&direction=entree`,
      `operations?${period}&min=abc`,
      `operations?${period}&q=a&q=b`,
      `summary?${period}&groupBy=year`,
    ]) {
      await get(wrong).expect(400);
    }
  });

  it('retrouve les anomalies semées, la journée et le rôle', async () => {
    const facts = DEMO_FACTS(today);
    const anomalies = (await get(`anomalies?${period}`)).body as {
      type: string;
      date: string;
      operationIds: number[];
    }[];
    const found = (type: string) =>
      anomalies.filter((a) => a.type === type).map((a) => a.date);
    expect(found('duplicate')).toEqual([facts.duplicate.date]);
    expect(found('unusual-amount')).toEqual([facts.unusual.date]);
    expect(found('unvalidated-day')).toEqual([facts.unvalidatedDay]);
    expect(found('missing-day')).toContain(facts.missingDay);

    const day = (await get(`days/${facts.missingDay}`)).body;
    expect(day).toEqual({ date: facts.missingDay, day: null, operations: [] });
    const reference = (await get('reference')).body;
    expect(reference).toMatchObject({ today, role: 'agent' });
    expect(reference.categories).toHaveLength(11);
  });

  it('estime une journée et refuse une date invalide', async () => {
    const estimate = (await get('forecast?date=2026-12-31').expect(200)).body;
    expect(estimate.basedOn).toHaveLength(8);
    expect(estimate.basedOn).not.toContain(today);
    expect(estimate.income.median).toBeGreaterThan(0);
    const week = (
      await get('forecast?from=2026-12-31&to=2027-01-06').expect(200)
    ).body;
    expect(week.days.length + week.skipped.length).toBe(7);
    expect(week.income).toBeGreaterThan(0);
    await get('forecast?from=2026-12-01&to=2027-01-31').expect(400);
    await get('forecast').expect(400);
    await get('forecast?date=demain').expect(400);
  });

  it('réserve les modifications à l’admin et totalise par agent', async () => {
    await get(`changes?${period}`).expect(403);
    const admin = (await db.orm.public.User.where({
      username: 'admin',
    }).first())!;
    const own = app.get(ToolTokenStore, { strict: false }).issue(admin.id);
    const changes = await http()
      .get(`/api/assistant/tools/changes?${period}`)
      .set('Authorization', `Bearer ${own}`)
      .expect(200);
    expect(Array.isArray(changes.body)).toBe(true);

    const { rows, totals } = (
      await get(`summary?${period}&groupBy=author`).expect(200)
    ).body as {
      rows: { key: string; income: number }[];
      totals: { income: number };
    };
    expect(rows.reduce((sum, r) => sum + r.income, 0)).toBe(totals.income);
    // Les mêmes chiffres sont retenus pour être montrés dans la discussion.
    const kept = app.get(ToolTokenStore, { strict: false }).take(token);
    expect(kept.at(-1)!.totals).toEqual(totals);
  });

  it('coupe l’accès d’un compte désactivé', async () => {
    await db.orm.public.User.where({ id: agentId }).updateAll({
      isActive: false,
    });
    await get('reference').expect(401);
  });
});
