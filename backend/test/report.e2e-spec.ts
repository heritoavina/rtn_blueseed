import { DEMO_FACTS, demoHistory } from '../prisma/demo-history.js';
import { seedDemoHistory } from '../prisma/seed.js';
import { sumTotals } from '../src/domains/report/entities/report-entity.js';
import { ReportRepositoryPrisma } from '../src/domains/report/report-repository-prisma.js';
import { db } from '../src/services/prisma-service.js';

const today = '2026-12-30';

describe('lecture des rapports', () => {
  const reports = new ReportRepositoryPrisma();
  const period = { from: '2026-10-01', to: today };
  const demo = demoHistory(today);

  beforeAll(() => seedDemoHistory(today), 600_000);
  afterAll(() => db.close());

  it('lit toute la période et filtre', async () => {
    const all = await reports.operations(period);
    expect(all).toHaveLength(demo.operations.length);
    expect(sumTotals(all)).toEqual(sumTotals(demo.operations));
    expect(all[0]!.createdBy).toBe('agent');

    const { duplicate } = DEMO_FACTS(today);
    const found = await reports.operations({
      from: duplicate.date,
      to: duplicate.date,
      categoryId: 'depenses',
      direction: 'out',
      q: 'gardien',
      min: 15_000,
      max: 15_000,
    });
    expect(found).toHaveLength(2);
  });

  it('résume les journées avec leur état', async () => {
    const days = await reports.days(period, today);
    expect(days).toHaveLength(demo.journals.length);
    const { unvalidatedDay } = DEMO_FACTS(today);
    expect(days.find((d) => d.date === unvalidatedDay)!.status).toBe('locked');
    expect(days.at(-1)).toMatchObject({ date: today, status: 'open' });
    expect(days[0]).toMatchObject({
      status: 'validated',
      validatedBy: 'agent',
    });
  });
});
