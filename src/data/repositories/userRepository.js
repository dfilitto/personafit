import { canUnlockPersona, getLevelFromXp } from '../../domain/gamification';
import { generateId } from '../../utils/id';

function mapUserProfileRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    displayName: row.display_name,
    activePersonaId: row.active_persona_id,
    fitCoinsBalance: row.fitcoins_balance,
    totalXp: row.total_xp,
    currentStreak: row.current_streak,
    bestStreak: row.best_streak,
    lastWorkoutDate: row.last_workout_date,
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

  return {
    unlocked: true,
    personaId,
    remainingBalance: check.remainingBalance,
  };
}
