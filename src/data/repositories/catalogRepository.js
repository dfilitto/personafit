import { getPersonaById as getStaticPersonaById } from '../catalog/personas';
import { resolveExerciseMedia } from '../media/mediaResolver';

function safeJsonParse(jsonString, fallback) {
  try {
    return JSON.parse(jsonString);
  } catch {
    return fallback;
  }
}

function mapPersonaRow(row) {
  if (!row) {
    return null;
  }

  const staticPersona = getStaticPersonaById(row.id);

  return {
    id: row.id,
    name: row.name,
    subtitle: row.title,
    style: row.style,
    difficulty: row.difficulty,
    accentColor: row.accent_color,
    unlockCost: row.unlock_cost,
    comingSoon: Boolean(row.coming_soon),
    psychology: row.psychology,
    dialogues: safeJsonParse(row.dialogue_json, staticPersona?.dialogues || {}),
    avatar: staticPersona?.avatar || null,
    isUnlocked: Boolean(row.is_unlocked),
    workoutCount: Number(row.workout_count ?? 0),
    updatedAt: row.updated_at,
  };
}

function mapExerciseRow(row) {
  if (!row) {
    return null;
  }

  const exercise = {
    id: row.id,
    name: row.name,
    muscleGroup: row.muscle_group,
    equipment: row.equipment,
    mediaImageKey: row.media_image_key,
    mediaVideoKey: row.media_video_key,
    instructions: safeJsonParse(row.instructions_json, []),
    updatedAt: row.updated_at,
  };

  return {
    ...exercise,
    media: resolveExerciseMedia(exercise),
  };
}

function mapWorkoutRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    personaId: row.persona_id,
    title: row.title,
    description: row.description,
    difficulty: row.difficulty,
    estimatedMinutes: row.estimated_minutes,
    rewardFitCoins: row.reward_fitcoins,
    rewardXp: row.reward_xp,
    orderIndex: row.order_index,
    exerciseCount: Number(row.exercise_count ?? 0),
    updatedAt: row.updated_at,
  };
}

export async function getPersonasWithStatus(db, userId) {
  const rows = await db.getAllAsync(
    `SELECT
      p.*,
      CASE WHEN up.persona_id IS NOT NULL THEN 1 ELSE 0 END AS is_unlocked,
      (SELECT COUNT(*) FROM workout_templates wt WHERE wt.persona_id = p.id) AS workout_count
    FROM personas p
    LEFT JOIN unlocked_personas up
      ON up.persona_id = p.id AND up.user_id = ?
    ORDER BY p.coming_soon ASC, p.unlock_cost ASC, p.name ASC`,
    [userId]
  );

  return rows.map(mapPersonaRow);
}

export async function getPersonaByIdFromDb(db, personaId, userId = null) {
  const row = await db.getFirstAsync(
    `SELECT
      p.*,
      CASE WHEN up.persona_id IS NOT NULL THEN 1 ELSE 0 END AS is_unlocked,
      (SELECT COUNT(*) FROM workout_templates wt WHERE wt.persona_id = p.id) AS workout_count
    FROM personas p
    LEFT JOIN unlocked_personas up
      ON up.persona_id = p.id AND up.user_id = ?
    WHERE p.id = ?`,
    [userId, personaId]
  );

  return mapPersonaRow(row);
}

export async function getAllExercises(db) {
  const rows = await db.getAllAsync(
    'SELECT * FROM exercises ORDER BY muscle_group ASC, name ASC'
  );
  return rows.map(mapExerciseRow);
}

export async function getExerciseByIdFromDb(db, exerciseId) {
  const row = await db.getFirstAsync('SELECT * FROM exercises WHERE id = ?', [
    exerciseId,
  ]);
  return mapExerciseRow(row);
}

export async function getWorkoutsByPersona(db, personaId) {
  const rows = await db.getAllAsync(
    `SELECT
      wt.*,
      (SELECT COUNT(*) FROM workout_exercises we WHERE we.workout_id = wt.id) AS exercise_count
    FROM workout_templates wt
    WHERE wt.persona_id = ?
    ORDER BY wt.order_index ASC`,
    [personaId]
  );

  return rows.map(mapWorkoutRow);
}

export async function getWorkoutDetail(db, workoutId) {
  const workoutRow = await db.getFirstAsync(
    `SELECT
      wt.*,
      (SELECT COUNT(*) FROM workout_exercises we WHERE we.workout_id = wt.id) AS exercise_count
    FROM workout_templates wt
    WHERE wt.id = ?`,
    [workoutId]
  );

  if (!workoutRow) {
    return null;
  }

  const exerciseRows = await db.getAllAsync(
    `SELECT
      we.id AS workout_exercise_id,
      we.order_index,
      we.sets,
      we.reps,
      we.duration_seconds,
      we.rest_seconds,
      we.persona_tip,
      e.id AS exercise_id,
      e.name,
      e.muscle_group,
      e.equipment,
      e.media_image_key,
      e.media_video_key,
      e.instructions_json
    FROM workout_exercises we
    INNER JOIN exercises e ON e.id = we.exercise_id
    WHERE we.workout_id = ?
    ORDER BY we.order_index ASC`,
    [workoutId]
  );

  const exercises = exerciseRows.map((row) => {
    const exerciseMeta = {
      id: row.exercise_id,
      name: row.name,
      muscleGroup: row.muscle_group,
      equipment: row.equipment,
      mediaImageKey: row.media_image_key,
      mediaVideoKey: row.media_video_key,
      instructions: safeJsonParse(row.instructions_json, []),
    };

    return {
      id: row.workout_exercise_id,
      exerciseId: row.exercise_id,
      orderIndex: row.order_index,
      sets: row.sets,
      reps: row.reps,
      durationSeconds: row.duration_seconds,
      restSeconds: row.rest_seconds,
      personaTip: row.persona_tip,
      exercise: {
        ...exerciseMeta,
        media: resolveExerciseMedia(exerciseMeta),
      },
    };
  });

  return {
    ...mapWorkoutRow(workoutRow),
    exercises,
  };
}
