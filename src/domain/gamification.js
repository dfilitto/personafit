export const XP_PER_LEVEL = 500;

export const STREAK_BONUSES = {
  3: { fitCoins: 40, xp: 50 },
  7: { fitCoins: 100, xp: 150 },
};

export function getLevelFromXp(totalXp = 0) {
  const safeXp = Math.max(0, Math.floor(totalXp));
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const currentLevelXp = safeXp % XP_PER_LEVEL;
  const progress = currentLevelXp / XP_PER_LEVEL;

  return {
    level,
    currentLevelXp,
    nextLevelXp: XP_PER_LEVEL,
    progress,
  };
}

export function calculateWorkoutRewards({
  baseFitCoins = 50,
  baseXp = 100,
  newStreak = 1,
  isFirstTimeWithPersona = false,
}) {
  let bonusFitCoins = 0;
  let bonusXp = 0;
  const bonusesApplied = [];

  if (isFirstTimeWithPersona) {
    bonusFitCoins += 30;
    bonusXp += 60;
    bonusesApplied.push('first_persona_workout');
  }

  const streakBonus = STREAK_BONUSES[newStreak];
  if (streakBonus) {
    bonusFitCoins += streakBonus.fitCoins;
    bonusXp += streakBonus.xp;
    bonusesApplied.push(`streak_${newStreak}`);
  }

  return {
    fitCoins: baseFitCoins + bonusFitCoins,
    xp: baseXp + bonusXp,
    bonusFitCoins,
    bonusXp,
    bonusesApplied,
  };
}

export function canUnlockPersona({ balance, unlockCost, unlockedIds = [], personaId }) {
  if (unlockedIds.includes(personaId)) {
    return { canUnlock: false, reason: 'already_unlocked' };
  }
  if (balance < unlockCost) {
    return {
      canUnlock: false,
      reason: 'insufficient_fitcoins',
      missingFitCoins: unlockCost - balance,
    };
  }
  return {
    canUnlock: true,
    remainingBalance: balance - unlockCost,
  };
}
