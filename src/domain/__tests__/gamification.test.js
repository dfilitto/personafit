import {
  calculateNextStreak,
  calculateWorkoutRewards,
  canUnlockPersona,
  getLevelFromXp,
  isComebackUser,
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

  describe('calculateNextStreak', () => {
    it('starts streak at 1 on the first workout', () => {
      expect(
        calculateNextStreak({
          currentStreak: 0,
          lastWorkoutDate: null,
          currentDate: '2026-12-28T10:00:00.000Z',
        })
      ).toEqual({
        currentStreak: 1,
        lastWorkoutDate: '2026-12-28',
        streakIncremented: true,
      });
    });

    it('keeps the same streak without incrementing when training twice on the same day', () => {
      expect(
        calculateNextStreak({
          currentStreak: 3,
          lastWorkoutDate: '2026-12-28',
          currentDate: '2026-12-28T18:30:00.000Z',
        })
      ).toEqual({
        currentStreak: 3,
        lastWorkoutDate: '2026-12-28',
        streakIncremented: false,
      });
    });

    it('increments streak on consecutive calendar days', () => {
      expect(
        calculateNextStreak({
          currentStreak: 2,
          lastWorkoutDate: '2026-12-27',
          currentDate: '2026-12-28T08:00:00.000Z',
        })
      ).toEqual({
        currentStreak: 3,
        lastWorkoutDate: '2026-12-28',
        streakIncremented: true,
      });
    });

    it('resets streak to 1 after missing one or more days', () => {
      expect(
        calculateNextStreak({
          currentStreak: 6,
          lastWorkoutDate: '2026-12-25',
          currentDate: '2026-12-28T08:00:00.000Z',
        })
      ).toEqual({
        currentStreak: 1,
        lastWorkoutDate: '2026-12-28',
        streakIncremented: true,
      });
    });
  });

  describe('isComebackUser', () => {
    it('returns false when user has never worked out', () => {
      expect(
        isComebackUser({
          lastWorkoutDate: null,
          currentDate: '2026-12-28',
        })
      ).toBe(false);
    });

    it('returns true when gap is at least 3 days', () => {
      expect(
        isComebackUser({
          lastWorkoutDate: '2026-12-25',
          currentDate: '2026-12-28',
        })
      ).toBe(true);
    });

    it('returns false when user trained recently', () => {
      expect(
        isComebackUser({
          lastWorkoutDate: '2026-12-27',
          currentDate: '2026-12-28',
        })
      ).toBe(false);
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

    it('does not reapply streak bonus when training again on the same day', () => {
      const result = calculateWorkoutRewards({
        baseFitCoins: 50,
        baseXp: 100,
        newStreak: 3,
        streakIncremented: false,
      });

      expect(result.fitCoins).toBe(50);
      expect(result.xp).toBe(100);
      expect(result.bonusesApplied).toEqual([]);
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

    it('blocks unlocking when persona is coming soon', () => {
      expect(
        canUnlockPersona({
          balance: 1000,
          unlockCost: 800,
          unlockedIds: ['ze_piquenique'],
          personaId: 'trevo_negro',
          comingSoon: true,
        })
      ).toEqual({
        canUnlock: false,
        reason: 'coming_soon',
      });
    });
  });
});
