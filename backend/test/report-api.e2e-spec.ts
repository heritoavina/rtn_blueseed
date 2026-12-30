import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DEMO_FACTS, demoHistory } from '../prisma/demo-history.js';
import { seedDemoHistory, TEST_PASSWORD } from '../prisma/seed.js';
import { AppModule } from '../src/app/app-module.js';
import { configureApp } from '../src/app/configure-app.js';
import { sumTotals } from '../src/domains/report/entities/report-entity.js';
import { db } from '../src/services/prisma-service.js';

const today = '2026-12-30';

describe('API des rapports', () => {
  let app: INestApplication;
  let cookie: string[];
  const demo = demoHistory(today);
  const between = (from: string, to: string) =>
    demo.operations.filter((o) => o.date >= from && o.date <= to);
  const get = (url: string) =>
    request(app.getHttpServer()).get(`/api${url}`).set('Cookie', cookie);

  beforeAll(async () => {
    process.env['CLOCK_TODAY'] = today;
    await seedDemoHistory(today);
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
    const r = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ username: 'dev', password: TEST_PASSWORD });
    cookie = r.headers['set-cookie'] as unknown as string[];
  }, 600_000);

  afterAll(async () => {
    delete process.env['CLOCK_TODAY'];
    await app?.close();
    await db.close();
  });

  it('refuse sans session', async () => {
    await request(app.getHttpServer())
      .get(`/api/reports/dashboard?from=${today}&to=${today}`)
      .expect(401);
  });

  it('donne les totaux par rubrique d’une journée', async () => {
    const { body } = await get('/journals/today').expect(200);
    const sum = Object.values(
      body.journal.categoryTotals as Record<string, { income: number }>,
    ).reduce((t, c) => t + c.income, 0);
    expect(sum).toBe(body.journal.totals.income);
  });

  it('tableau de bord : période, période précédente, 6 dernières lignes', async () => {
    const { body } = await get(
      '/reports/dashboard?from=2026-12-24&to=2026-12-30',
    ).expect(200);
    expect(body.totals).toEqual(sumTotals(between('2026-12-24', today)));
    expect(body.previousTotals).toEqual(
      sumTotals(between('2026-12-17', '2026-12-23')),
    );
    expect(body.venteTsena.total).toBe(
      between('2026-12-24', today)
        .filter((o) => o.categoryId === 'vente-tsena')
        .reduce((t, o) => t + o.amount, 0),
    );
    expect(body.lastIncome).toHaveLength(6);
    expect(body.lastExpense).toHaveLength(6);
    expect(body.lastIncome[0].date).toBe(today);
  });

  it('liste les journées et refuse une période à l’envers', async () => {
    const { body } = await get(
      '/reports/days?from=2026-12-24&to=2026-12-30',
    ).expect(200);
    expect(body.at(-1)).toMatchObject({ date: today, status: 'open' });
    await get('/reports/days?from=2026-12-30&to=2026-12-01').expect(400);
  });

  it('compare de 2 à 5 journées', async () => {
    const { unvalidatedDay } = DEMO_FACTS(today);
    const { body } = await get(
      `/reports/compare?dates=${today},${unvalidatedDay}`,
    ).expect(200);
    expect(body.days.map((d: { date: string }) => d.date)).toEqual([
      today,
      unvalidatedDay,
    ]);
    expect(body.days[0].totals).toEqual(sumTotals(between(today, today)));
    expect(body.days[0].categoryTotals.depenses.count).toBe(1);
    await get(`/reports/compare?dates=${today}`).expect(400);
    await get(`/reports/compare?dates=${today},${today}`).expect(400);
    await get(
      '/reports/compare?dates=2026-12-01,2026-12-02,2026-12-03,2026-12-04,2026-12-05,2026-12-07',
    ).expect(400);
  });

  it('récapitule : la somme des lignes égale le total', async () => {
    for (const by of ['category', 'month']) {
      const { body } = await get(
        `/reports/summary?from=2026-10-02&to=${today}&groupBy=${by}`,
      ).expect(200);
      expect(
        body.rows.reduce(
          (t: number, r: { balance: number }) => t + r.balance,
          0,
        ),
      ).toBe(body.totals.balance);
    }
    const empty = await get(
      '/reports/summary?from=2020-01-01&to=2020-01-31&groupBy=month',
    ).expect(200);
    expect(empty.body).toEqual({ rows: [], totals: sumTotals([]) });
    await get(
      `/reports/summary?from=${today}&to=${today}&groupBy=autre`,
    ).expect(400);
  });

  it('donne toutes les opérations d’une période pour l’export', async () => {
    const { body } = await get(
      `/reports/operations?from=2026-12-24&to=${today}`,
    ).expect(200);
    expect(body).toHaveLength(between('2026-12-24', today).length);
  });
});
