import {
  calculateWorkoutRewards,
  canUnlockPersona,
  getLevelFromXp,
} from '../gamification';

describe('gamification domain', () => {
  describe('getLevelFromXp', () => {
    it('starts at level 1 with 0 XP', () => {
      expect(getLevelFromXp(0)).toEqual({
        level: 1,
        currentLevelXp: 0,
        nextLevelXp: 500,
        progress: 0,
      });
    });

    it('advances level every 500 XP', () => {
      expect(getLevelFromXp(750)).toEqual({
        level: 2,
        currentLevelXp: 250,
        nextLevelXp: 500,
        progress: 0.5,
      });
    });

    it('clamps negative XP to 0', () => {
      expect(getLevelFromXp(-120).level).toBe(1);
    });
  });

  describe('calculateWorkoutRewards', () => {
    it('returns base rewards when no bonus applies', () => {
      const result = calculateWorkoutRewards({
        baseFitCoins: 50,
        baseXp: 100,
        newStreak: 1,
      });

      expect(result.fitCoins).toBe(50);
      expect(result.xp).toBe(100);
      expect(result.bonusesApplied).toEqual([]);
    });

    it('applies first persona workout and 3-day streak bonuses together', () => {
      const result = calculateWorkoutRewards({
        baseFitCoins: 80,
        baseXp: 180,
        newStreak: 3,
        isFirstTimeWithPersona: true,
      });

      expect(result.fitCoins).toBe(150);
      expect(result.xp).toBe(290);
      expect(result.bonusesApplied).toEqual([
        'first_persona_workout',
        'streak_3',
      ]);
    });
  });

  describe('canUnlockPersona', () => {
    it('allows unlocking when balance covers cost', () => {
      expect(
        canUnlockPersona({
          balance: 200,
          unlockCost: 150,
          unlockedIds: ['ze_piquenique'],
          personaId: 'ze_chorao',
        })
      ).toEqual({
        canUnlock: true,
        remainingBalance: 50,
      });
    });

    it('blocks unlocking when FitCoins are insufficient', () => {
      expect(
        canUnlockPersona({
          balance: 100,
          unlockCost: 150,
          unlockedIds: ['ze_piquenique'],
          personaId: 'ze_chorao',
        })
      ).toEqual({
        canUnlock: false,
        reason: 'insufficient_fitcoins',
        missingFitCoins: 50,
      });
    });

    it('blocks unlocking when persona is already unlocked', () => {
      expect(
        canUnlockPersona({
          balance: 500,
          unlockCost: 0,
          unlockedIds: ['ze_piquenique'],
          personaId: 'ze_piquenique',
        })
      ).toEqual({
        canUnlock: false,
        reason: 'already_unlocked',
      });
    });
  });
});
