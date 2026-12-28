export const XP_PER_LEVEL = 500;

export const WORKOUT_REWARD_TIERS = {
  leve: { fitCoins: 50, xp: 100 },
  moderado: { fitCoins: 80, xp: 180 },
  intenso: { fitCoins: 120, xp: 260 },
};

export const STREAK_BONUSES = {
  3: { fitCoins: 40, xp: 50 },
  7: { fitCoins: 100, xp: 150 },
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function toDateKey(dateInput = new Date()) {
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    return dateInput;
  }

  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date value: ${String(dateInput)}`);
  }

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function diffDaysBetweenDateKeys(earlierDateInput, laterDateInput) {
  const earlierKey = toDateKey(earlierDateInput);
  const laterKey = toDateKey(laterDateInput);

  const [y1, m1, d1] = earlierKey.split('-').map(Number);
  const [y2, m2, d2] = laterKey.split('-').map(Number);

  const utcEarlier = Date.UTC(y1, m1 - 1, d1);
  const utcLater = Date.UTC(y2, m2 - 1, d2);

  return Math.round((utcLater - utcEarlier) / MS_PER_DAY);
}

export function calculateNextStreak({
  currentStreak = 0,
  lastWorkoutDate = null,
  currentDate = new Date(),
}) {
  const todayKey = toDateKey(currentDate);
  const safeCurrentStreak = Math.max(0, Math.floor(currentStreak));

  if (!lastWorkoutDate) {
    return {
      currentStreak: 1,
      lastWorkoutDate: todayKey,
      streakIncremented: true,
    };
  }

  const dayDiff = diffDaysBetweenDateKeys(lastWorkoutDate, todayKey);

  if (dayDiff <= 0) {
    return {
      currentStreak: Math.max(1, safeCurrentStreak),
      lastWorkoutDate: toDateKey(lastWorkoutDate),
      streakIncremented: false,
    };
  }

  if (dayDiff === 1) {
    return {
      currentStreak: safeCurrentStreak + 1,
      lastWorkoutDate: todayKey,
      streakIncremented: true,
    };
  }

  return {
    currentStreak: 1,
    lastWorkoutDate: todayKey,
    streakIncremented: true,
  };
}

export function isComebackUser({
  lastWorkoutDate = null,
  currentDate = new Date(),
  thresholdDays = 3,
}) {
  if (!lastWorkoutDate) {
    return false;
  }

  return diffDaysBetweenDateKeys(lastWorkoutDate, currentDate) >= thresholdDays;
}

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
  streakIncremented = true,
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

  const streakBonus = streakIncremented ? STREAK_BONUSES[newStreak] : null;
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

export function canUnlockPersona({
  balance,
  unlockCost,
  unlockedIds = [],
  personaId,
  comingSoon = false,
}) {
  if (comingSoon) {
    return { canUnlock: false, reason: 'coming_soon' };
  }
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
