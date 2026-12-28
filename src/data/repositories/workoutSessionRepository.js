import {
  calculateNextStreak,
  calculateWorkoutRewards,
  getLevelFromXp,
} from '../../domain/gamification';
import { generateId } from '../../utils/id';

export async function completeWorkoutSession(
  db,
  {
    userId,
    workoutId,
    durationSeconds = 0,
    completedAt = new Date().toISOString(),
  }
) {
  const userRow = await db.getFirstAsync(
    'SELECT * FROM user_profile WHERE id = ?',
    [userId]
  );
  if (!userRow) {
    throw new Error(`Usuário "${userId}" não encontrado.`);
  }

  const workoutRow = await db.getFirstAsync(
    'SELECT * FROM workout_templates WHERE id = ?',
    [workoutId]
  );
  if (!workoutRow) {
    throw new Error(`Treino "${workoutId}" não encontrado.`);
  }

  const previousPersonaSessions = await db.getFirstAsync(
    `SELECT COUNT(*) AS total
     FROM workout_sessions
     WHERE user_id = ? AND persona_id = ?`,
    [userId, workoutRow.persona_id]
  );

  const isFirstTimeWithPersona =
    Number(previousPersonaSessions?.total ?? 0) === 0;

  const streakResult = calculateNextStreak({
    currentStreak: userRow.current_streak,
    lastWorkoutDate: userRow.last_workout_date,
    currentDate: completedAt,
  });

  const rewards = calculateWorkoutRewards({
    baseFitCoins: workoutRow.reward_fitcoins,
    baseXp: workoutRow.reward_xp,
    newStreak: streakResult.currentStreak,
    streakIncremented: streakResult.streakIncremented,
    isFirstTimeWithPersona,
  });

  const newBalance = userRow.fitcoins_balance + rewards.fitCoins;
  const newTotalXp = userRow.total_xp + rewards.xp;
  const newBestStreak = Math.max(
    userRow.best_streak,
    streakResult.currentStreak
  );
  const safeDurationSeconds = Math.max(
    0,
    Math.round(durationSeconds || workoutRow.estimated_minutes * 60)
  );

  const sessionId = generateId();
  const transactionId = generateId();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO workout_sessions (
        id, user_id, workout_id, persona_id,
        earned_fitcoins, earned_xp, duration_seconds,
        completed_at, updated_at, sync_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        sessionId,
        userId,
        workoutRow.id,
        workoutRow.persona_id,
        rewards.fitCoins,
        rewards.xp,
        safeDurationSeconds,
        completedAt,
        completedAt,
      ]
    );

    await db.runAsync(
      `INSERT INTO fitcoin_transactions (
        id, user_id, amount, type, reference_id, description,
        created_at, updated_at, sync_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        transactionId,
        userId,
        rewards.fitCoins,
        'workout_reward',
        sessionId,
        `Treino concluído: ${workoutRow.title}`,
        completedAt,
        completedAt,
      ]
    );

    await db.runAsync(
      `UPDATE user_profile
       SET fitcoins_balance = ?,
           total_xp = ?,
           current_streak = ?,
           best_streak = ?,
           last_workout_date = ?,
           updated_at = ?,
           sync_status = 'pending'
       WHERE id = ?`,
      [
        newBalance,
        newTotalXp,
        streakResult.currentStreak,
        newBestStreak,
        streakResult.lastWorkoutDate,
        completedAt,
        userId,
      ]
    );
  });

  return {
    sessionId,
    workoutId: workoutRow.id,
    personaId: workoutRow.persona_id,
    rewards,
    streak: streakResult.currentStreak,
    bestStreak: newBestStreak,
    newBalance,
    newTotalXp,
    levelInfo: getLevelFromXp(newTotalXp),
  };
}

export async function getWorkoutHistory(db, userId, limit = 20) {
  const rows = await db.getAllAsync(
    `SELECT
      ws.*,
      wt.title AS workout_title,
      wt.difficulty AS workout_difficulty,
      p.name AS persona_name,
      p.accent_color AS persona_accent_color
    FROM workout_sessions ws
    INNER JOIN workout_templates wt ON wt.id = ws.workout_id
    INNER JOIN personas p ON p.id = ws.persona_id
    WHERE ws.user_id = ?
    ORDER BY ws.completed_at DESC
    LIMIT ?`,
    [userId, limit]
  );

  return rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    workoutId: row.workout_id,
    workoutTitle: row.workout_title,
    workoutDifficulty: row.workout_difficulty,
    personaId: row.persona_id,
    personaName: row.persona_name,
    personaAccentColor: row.persona_accent_color,
    earnedFitCoins: row.earned_fitcoins,
    earnedXp: row.earned_xp,
    durationSeconds: row.duration_seconds,
    completedAt: row.completed_at,
    syncStatus: row.sync_status,
  }));
}

export async function getFitCoinTransactions(db, userId, limit = 30) {
  const rows = await db.getAllAsync(
    `SELECT *
     FROM fitcoin_transactions
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT ?`,
    [userId, limit]
  );

  return rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    amount: row.amount,
    type: row.type,
    referenceId: row.reference_id,
    description: row.description,
    createdAt: row.created_at,
    syncStatus: row.sync_status,
  }));
}

export async function getUserStats(db, userId) {
  const userRow = await db.getFirstAsync(
    'SELECT * FROM user_profile WHERE id = ?',
    [userId]
  );
  if (!userRow) {
    return null;
  }

  const aggRow = await db.getFirstAsync(
    `SELECT
      COUNT(*) AS total_workouts,
      COALESCE(SUM(duration_seconds), 0) AS total_duration_seconds,
      COALESCE(SUM(earned_fitcoins), 0) AS total_fitcoins_earned
    FROM workout_sessions
    WHERE user_id = ?`,
    [userId]
  );

  return {
    totalWorkouts: Number(aggRow?.total_workouts ?? 0),
    totalMinutes: Math.round(Number(aggRow?.total_duration_seconds ?? 0) / 60),
    totalFitCoinsEarned: Number(aggRow?.total_fitcoins_earned ?? 0),
    currentStreak: userRow.current_streak,
    bestStreak: userRow.best_streak,
    fitCoinsBalance: userRow.fitcoins_balance,
    totalXp: userRow.total_xp,
    levelInfo: getLevelFromXp(userRow.total_xp),
  };
}
