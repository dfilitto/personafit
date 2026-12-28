import { getPersonaById } from '../../data/catalog/personas';
import {
  DIALOGUE_CONTEXTS,
  getHomeDialogue,
  getPersonaDialogue,
} from '../dialogue';

describe('dialogue domain', () => {
  const zePiquenique = getPersonaById('ze_piquenique');

  it('returns contextual lines for all supported dialogue contexts', () => {
    Object.values(DIALOGUE_CONTEXTS).forEach((context) => {
      const line = getPersonaDialogue(zePiquenique, context);
      expect(typeof line).toBe('string');
      expect(line.length).toBeGreaterThan(0);
    });
  });

  it('returns comeback dialogue on Home when user was away for 3+ days', () => {
    const line = getHomeDialogue(zePiquenique, {
      lastWorkoutDate: '2026-12-20',
      currentDate: '2026-12-28',
    });

    expect(zePiquenique.dialogues.comeback).toContain(line);
  });

  it('returns welcome dialogue on Home when user trained recently', () => {
    const line = getHomeDialogue(zePiquenique, {
      lastWorkoutDate: '2026-12-27',
      currentDate: '2026-12-28',
    });

    expect(zePiquenique.dialogues.welcome).toContain(line);
  });
});
