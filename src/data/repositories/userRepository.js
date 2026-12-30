import { canUnlockPersona, getLevelFromXp } from '../../domain/gamification';
import {
  calculateBmi,
  EXPERIENCE_LEVELS,
  FITNESS_GOALS,
} from '../../domain/profile';
import { generateId } from '../../utils/id';
import { syncAchievementsForUser } from './achievementRepository';

const VALID_GOAL_IDS = new Set(FITNESS_GOALS.map((g) => g.id));
const VALID_LEVEL_IDS = new Set(EXPERIENCE_LEVELS.map((l) => l.id));

function sanitizeNullableInt(value, min, max) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const parsed = Number.parseInt(String(value).replace(',', '.'), 10);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    return null;
  }
  return parsed;
}

function sanitizeNullableFloat(value, min, max) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const parsed = Number.parseFloat(String(value).replace(',', '.'));
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    return null;
  }
  return Math.round(parsed * 10) / 10;
}

function sanitizeWeeklyGoalDays(value) {
  const parsed = Number.parseInt(String(value ?? 3), 10);
  if (!Number.isFinite(parsed)) {
    return 3;
  }
  return Math.min(7, Math.max(1, parsed));
}

function mapUserProfileRow(row) {
  if (!row) {
    return null;
  }

  const heightCm = row.height_cm ?? null;
  const weightKg = row.weight_kg ?? null;

  return {
    id: row.id,
    displayName: row.display_name,
    activePersonaId: row.active_persona_id,
    avatarType: row.avatar_type || 'preset',
    avatarValue: row.avatar_value || 'atleta_corredor',
    fitCoinsBalance: row.fitcoins_balance,
    totalXp: row.total_xp,
    currentStreak: row.current_streak,
    bestStreak: row.best_streak,
    lastWorkoutDate: row.last_workout_date,
    onboardingCompleted: Boolean(row.onboarding_completed),
    fitnessGoal: row.fitness_goal || 'saude',
    experienceLevel: row.experience_level || 'iniciante',
    weeklyGoalDays: Number(row.weekly_goal_days ?? 3),
    age: row.age ?? null,
    heightCm,
    weightKg,
    bmi: calculateBmi(weightKg, heightCm),
    updatedAt: row.updated_at,
    syncStatus: row.sync_status,
    levelInfo: getLevelFromXp(row.total_xp),
  };
}

export async function getUserProfile(db) {
  const row = await db.getFirstAsync('SELECT * FROM user_profile LIMIT 1');
  return mapUserProfileRow(row);
}

export async function getUnlockedPersonaIds(db, userId) {
  const rows = await db.getAllAsync(
    'SELECT persona_id FROM unlocked_personas WHERE user_id = ?',
    [userId]
  );
  return rows.map((row) => row.persona_id);
}

export async function updateDisplayName(
  db,
  userId,
  displayName,
  now = new Date().toISOString()
) {
  const trimmed = String(displayName || '').trim();
  if (!trimmed) {
    throw new Error('O nome de exibição não pode ser vazio.');
  }

  await db.runAsync(
    `UPDATE user_profile
     SET display_name = ?, updated_at = ?, sync_status = 'pending'
     WHERE id = ?`,
    [trimmed, now, userId]
  );

  return getUserProfile(db);
}

export async function updateUserAvatar(
  db,
  userId,
  { avatarType = 'preset', avatarValue = 'atleta_corredor' },
  now = new Date().toISOString()
) {
  const safeType = avatarType === 'custom' ? 'custom' : 'preset';
  const safeValue = String(avatarValue || '').trim() || 'atleta_corredor';

  await db.runAsync(
    `UPDATE user_profile
     SET avatar_type = ?,
         avatar_value = ?,
         updated_at = ?,
         sync_status = 'pending'
     WHERE id = ?`,
    [safeType, safeValue, now, userId]
  );

  return getUserProfile(db);
}

export async function updateUserProfile(
  db,
  userId,
  {
    displayName,
    fitnessGoal,
    experienceLevel,
    weeklyGoalDays,
    age,
    heightCm,
    weightKg,
  },
  now = new Date().toISOString()
) {
  const trimmedName = String(displayName || '').trim();
  if (!trimmedName) {
    throw new Error('O nome de exibição não pode ser vazio.');
  }

  const safeGoal = VALID_GOAL_IDS.has(fitnessGoal) ? fitnessGoal : 'saude';
  const safeLevel = VALID_LEVEL_IDS.has(experienceLevel)
    ? experienceLevel
    : 'iniciante';
  const safeWeeklyGoal = sanitizeWeeklyGoalDays(weeklyGoalDays);
  const safeAge = sanitizeNullableInt(age, 10, 110);
  const safeHeightCm = sanitizeNullableInt(heightCm, 100, 250);
  const safeWeightKg = sanitizeNullableFloat(weightKg, 20, 350);

  const latestMeasurement = await db.getFirstAsync(
    `SELECT weight_kg, height_cm
     FROM body_measurements
     WHERE user_id = ?
     ORDER BY recorded_at DESC
     LIMIT 1`,
    [userId]
  );

  const shouldRecordMeasurement =
    safeWeightKg !== null &&
    (!latestMeasurement ||
      latestMeasurement.weight_kg !== safeWeightKg ||
      (safeHeightCm !== null && latestMeasurement.height_cm !== safeHeightCm));

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE user_profile
       SET display_name = ?,
           fitness_goal = ?,
           experience_level = ?,
           weekly_goal_days = ?,
           age = ?,
           height_cm = ?,
           weight_kg = ?,
           updated_at = ?,
           sync_status = 'pending'
       WHERE id = ?`,
      [
        trimmedName,
        safeGoal,
        safeLevel,
        safeWeeklyGoal,
        safeAge,
        safeHeightCm,
        safeWeightKg,
        now,
        userId,
      ]
    );

    if (shouldRecordMeasurement) {
      const bmiInfo = calculateBmi(safeWeightKg, safeHeightCm);
      await db.runAsync(
        `INSERT INTO body_measurements (
          id, user_id, recorded_at, weight_kg, height_cm, bmi,
          note, updated_at, sync_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [
          generateId(),
          userId,
          now,
          safeWeightKg,
          safeHeightCm,
          bmiInfo ? bmiInfo.value : null,
          'Atualização pelo Perfil',
          now,
        ]
      );
    }
  });

  return getUserProfile(db);
}

export async function completeOnboarding(
  db,
  {
    userId,
    displayName,
    activePersonaId = 'ze_piquenique',
    fitnessGoal = 'saude',
    experienceLevel = 'iniciante',
    weeklyGoalDays = 3,
    now = new Date().toISOString(),
  }
) {
  const trimmed = String(displayName || '').trim() || 'Atleta';

  const unlocked = await db.getFirstAsync(
    'SELECT 1 AS found FROM unlocked_personas WHERE user_id = ? AND persona_id = ?',
    [userId, activePersonaId]
  );

  const safePersonaId = unlocked ? activePersonaId : 'ze_piquenique';
  const safeGoal = VALID_GOAL_IDS.has(fitnessGoal) ? fitnessGoal : 'saude';
  const safeLevel = VALID_LEVEL_IDS.has(experienceLevel)
    ? experienceLevel
    : 'iniciante';
  const safeWeeklyGoal = sanitizeWeeklyGoalDays(weeklyGoalDays);

  await db.runAsync(
    `UPDATE user_profile
     SET display_name = ?,
         active_persona_id = ?,
         fitness_goal = ?,
         experience_level = ?,
         weekly_goal_days = ?,
         onboarding_completed = 1,
         updated_at = ?,
         sync_status = 'pending'
     WHERE id = ?`,
    [
      trimmed,
      safePersonaId,
      safeGoal,
      safeLevel,
      safeWeeklyGoal,
      now,
      userId,
    ]
  );

  return getUserProfile(db);
}

export async function resetOnboarding(
  db,
  userId,
  now = new Date().toISOString()
) {
  await db.runAsync(
    `UPDATE user_profile
     SET onboarding_completed = 0,
         updated_at = ?,
         sync_status = 'pending'
     WHERE id = ?`,
    [now, userId]
  );

  return getUserProfile(db);
}

export async function setActivePersona(
  db,
  userId,
  personaId,
  now = new Date().toISOString()
) {
  const unlocked = await db.getFirstAsync(
    'SELECT 1 AS found FROM unlocked_personas WHERE user_id = ? AND persona_id = ?',
    [userId, personaId]
  );

  if (!unlocked) {
    throw new Error(
      `A persona "${personaId}" precisa ser desbloqueada antes de ser ativada.`
    );
  }

  await db.runAsync(
    `UPDATE user_profile
     SET active_persona_id = ?, updated_at = ?, sync_status = 'pending'
     WHERE id = ?`,
    [personaId, now, userId]
  );

  return getUserProfile(db);
}

export async function unlockPersona(
  db,
  userId,
  personaId,
  now = new Date().toISOString()
) {
  const userRow = await db.getFirstAsync(
    'SELECT * FROM user_profile WHERE id = ?',
    [userId]
  );
  if (!userRow) {
    throw new Error(`Usuário "${userId}" não encontrado.`);
  }

  const personaRow = await db.getFirstAsync(
    'SELECT id, name, unlock_cost, coming_soon FROM personas WHERE id = ?',
    [personaId]
  );
  if (!personaRow) {
    throw new Error(`Persona "${personaId}" não encontrada.`);
  }

  const unlockedIds = await getUnlockedPersonaIds(db, userId);

  const check = canUnlockPersona({
    balance: userRow.fitcoins_balance,
    unlockCost: personaRow.unlock_cost,
    unlockedIds,
    personaId,
    comingSoon: Boolean(personaRow.coming_soon),
  });

  if (!check.canUnlock) {
    return {
      unlocked: false,
      reason: check.reason,
      missingFitCoins: check.missingFitCoins ?? 0,
    };
  }

  const unlockRecordId = generateId();
  const transactionId = generateId();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE user_profile
       SET fitcoins_balance = ?, updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [check.remainingBalance, now, userId]
    );

    await db.runAsync(
      `INSERT INTO unlocked_personas (
        id, user_id, persona_id, unlocked_at, updated_at, sync_status
      ) VALUES (?, ?, ?, ?, ?, 'pending')`,
      [unlockRecordId, userId, personaId, now, now]
    );

    if (personaRow.unlock_cost > 0) {
      await db.runAsync(
        `INSERT INTO fitcoin_transactions (
          id, user_id, amount, type, reference_id, description,
          created_at, updated_at, sync_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [
          transactionId,
          userId,
          -personaRow.unlock_cost,
          'persona_unlock',
          personaId,
          `Desbloqueio da persona ${personaRow.name}`,
          now,
          now,
        ]
      );
    }
  });

  const achievementSync = await syncAchievementsForUser(db, userId, now);
  const updatedProfile = await getUserProfile(db);

  return {
    unlocked: true,
    personaId,
    remainingBalance: updatedProfile.fitCoinsBalance,
    newlyUnlockedAchievements: achievementSync.newlyUnlocked,
    achievementRewards: {
      fitCoins: achievementSync.bonusFitCoins,
      xp: achievementSync.bonusXp,
    },
  };
}
