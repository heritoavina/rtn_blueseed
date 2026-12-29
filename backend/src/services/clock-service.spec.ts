import { afterEach, vi } from 'vitest';
import { ClockService } from './clock-service.js';

describe('horloge', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('fige la date sur une base de test seulement', () => {
    vi.stubEnv('CLOCK_TODAY', '2026-01-15');
    vi.stubEnv('DATABASE_URL', 'postgresql://rtn:x@127.0.0.1:5432/rtn_test');
    expect(new ClockService().today()).toBe('2026-01-15');
    vi.stubEnv('DATABASE_URL', 'postgresql://rtn:x@127.0.0.1:5432/rtn');
    expect(new ClockService().today()).not.toBe('2026-01-15');
  });
});
