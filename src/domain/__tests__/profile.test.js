import {
  calculateBmi,
  getExperienceLevelById,
  getFitnessGoalById,
  getStartOfWeekIso,
} from '../profile';

describe('profile domain', () => {
  describe('calculateBmi', () => {
    it('calculates normal BMI and formats with Brazilian decimal comma', () => {
      expect(calculateBmi(75, 180)).toEqual({
        value: 23.1,
        formatted: '23,1',
        category: 'Peso adequado',
        tone: 'success',
      });
    });

    it('classifies underweight and overweight ranges', () => {
      expect(calculateBmi(52, 175).category).toBe('Abaixo do peso');
      expect(calculateBmi(86, 175).category).toBe('Sobrepeso');
      expect(calculateBmi(105, 175).category).toBe('Obesidade');
    });

    it('returns null when measurements are missing or out of valid bounds', () => {
      expect(calculateBmi(null, 175)).toBeNull();
      expect(calculateBmi(75, null)).toBeNull();
      expect(calculateBmi(5, 175)).toBeNull();
      expect(calculateBmi(75, 50)).toBeNull();
    });
  });

  describe('getStartOfWeekIso', () => {
    it('returns Monday 00:00:00 UTC for mid-week and Sunday dates', () => {
      // 2026-12-29 is Tuesday -> Monday is 2026-12-28
      expect(getStartOfWeekIso('2026-12-29T15:30:00.000Z')).toBe(
        '2026-12-28T00:00:00.000Z'
      );
      // 2026-12-27 is Sunday -> Monday is 2026-12-21
      expect(getStartOfWeekIso('2026-12-27T20:00:00.000Z')).toBe(
        '2026-12-21T00:00:00.000Z'
      );
    });
  });

  describe('lookup helpers', () => {
    it('falls back safely for unknown IDs', () => {
      expect(getFitnessGoalById('hipertrofia').id).toBe('hipertrofia');
      expect(getFitnessGoalById('unknown').id).toBe('saude');
      expect(getExperienceLevelById('avancado').id).toBe('avancado');
      expect(getExperienceLevelById('unknown').id).toBe('iniciante');
    });
  });
});
