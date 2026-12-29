import { generateId } from '../../utils/id';
import { evaluateAchievements } from '../catalog/achievements';

async function loadAchievementMetrics(db, userId) {
  const userRow = await db.getFirstAsync(
    'SELECT best_streak FROM user_profile WHERE id = ?',
    [userId]
  );

  const sessionAgg = await db.getFirstAsync(
    `SELECT COUNT(*) AS total_workouts
     FROM workout_sessions
     WHERE user_id = ?`,
    [userId]
  );

  const unlockedAgg = await db.getFirstAsync(
    `SELECT COUNT(*) AS unlocked_personas_count
     FROM unlocked_personas
     WHERE user_id = ?`,
    [userId]
  );

  const earnedAgg = await db.getFirstAsync(
    `SELECT COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0) AS total_earned
     FROM fitcoin_transactions
     WHERE user_id = ?`,
    [userId]
  );

  return {
    totalWorkouts: Number(sessionAgg?.total_workouts ?? 0),
    bestStreak: Number(userRow?.best_streak ?? 0),
    unlockedPersonasCount: Number(unlockedAgg?.unlocked_personas_count ?? 0),
    totalFitCoinsEarned: Number(earnedAgg?.total_earned ?? 0),
  };
}

export async function getAchievementsWithProgress(db, userId) {
  const [metrics, unlockedRows] = await Promise.all([
    loadAchievementMetrics(db, userId),
    db.getAllAsync(
      'SELECT achievement_id, unlocked_at FROM user_achievements WHERE user_id = ?',
      [userId]
    ),
  ]);

  const unlockedMap = new Map(
    unlockedRows.map((row) => [row.achievement_id, row.unlocked_at])
  );

  const items = evaluateAchievements(metrics).map((item) => ({
    ...item,
    isUnlocked: unlockedMap.has(item.id),
    unlockedAt: unlockedMap.get(item.id) || null,
  }));

  const unlockedCount = items.filter((item) => item.isUnlocked).length;

  return {
    items,
    unlockedCount,
    totalCount: items.length,
    metrics,
  };
}

export async function syncAchievementsForUser(
  db,
  userId,
  now = new Date().toISOString()
) {
  const { items } = await getAchievementsWithProgress(db, userId);
  const toUnlock = items.filter((item) => item.qualifies && !item.isUnlocked);

  if (toUnlock.length === 0) {
    return {
      newlyUnlocked: [],
      bonusFitCoins: 0,
      bonusXp: 0,
    };
  }

  let bonusFitCoins = 0;
  let bonusXp = 0;

  await db.withTransactionAsync(async () => {
    for (const achievement of toUnlock) {
      await db.runAsync(
        `INSERT OR IGNORE INTO user_achievements (
          id, user_id, achievement_id, unlocked_at, updated_at, sync_status
        ) VALUES (?, ?, ?, ?, ?, 'pending')`,
        [generateId(), userId, achievement.id, now, now]
      );

      bonusFitCoins += achievement.rewardFitCoins;
      bonusXp += achievement.rewardXp;

      if (achievement.rewardFitCoins > 0) {
        await db.runAsync(
          `INSERT INTO fitcoin_transactions (
            id, user_id, amount, type, reference_id, description,
            created_at, updated_at, sync_status
          ) VALUES (?, ?, ?, 'achievement_reward', ?, ?, ?, ?, 'pending')`,
          [
            generateId(),
            userId,
            achievement.rewardFitCoins,
            achievement.id,
            `Conquista desbloqueada: ${achievement.title}`,
            now,
            now,
          ]
        );
      }
    }

    await db.runAsync(
      `UPDATE user_profile
       SET fitcoins_balance = fitcoins_balance + ?,
           total_xp = total_xp + ?,
           updated_at = ?,
           sync_status = 'pending'
       WHERE id = ?`,
      [bonusFitCoins, bonusXp, now, userId]
    );
  });

  return {
    newlyUnlocked: toUnlock.map((item) => ({
      ...item,
      isUnlocked: true,
      unlockedAt: now,
    })),
    bonusFitCoins,
    bonusXp,
  };
}
