import { eveningDate } from './evening-entity.js';

describe('demande de point du soir', () => {
  const at = (message: string) => eveningDate(message, '2026-12-31');

  it('vise aujourd’hui, hier ou la date écrite', () => {
    expect(at('Fais le point du soir d’aujourd’hui.')).toBe('2026-12-31');
    expect(at('Point du soir d’hier')).toBe('2026-12-30');
    expect(at('point du soir d’avant-hier')).toBe('2026-12-29');
    expect(at('Point du soir du 28/12')).toBe('2026-12-28');
    expect(at('Point du soir du 31/02')).toBe('2026-12-31');
  });

  it('ignore les autres questions', () => {
    expect(at('Que s’est-il passé hier ?')).toBeNull();
  });
});
