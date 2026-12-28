import { generateId } from '../../utils/id';
import { EXERCISES } from '../catalog/exercises';
import { PERSONAS } from '../catalog/personas';
import { WORKOUT_TEMPLATES } from '../catalog/workouts';

const DEFAULT_PERSONA_ID = 'ze_piquenique';
const DEFAULT_DISPLAY_NAME = 'Atleta';

export async function seedCatalog(db, now = new Date().toISOString()) {
  for (const persona of PERSONAS) {
    await db.runAsync(
      `INSERT INTO personas (
        id, name, title, style, difficulty, accent_color,
        unlock_cost, coming_soon, psychology, dialogue_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        title = excluded.title,
        style = excluded.style,
        difficulty = excluded.difficulty,
        accent_color = excluded.accent_color,
        unlock_cost = excluded.unlock_cost,
        coming_soon = excluded.coming_soon,
        psychology = excluded.psychology,
        dialogue_json = excluded.dialogue_json,
        updated_at = excluded.updated_at`,
      [
        persona.id,
        persona.name,
        persona.subtitle,
        persona.style,
        persona.difficulty,
        persona.accentColor,
        persona.unlockCost,
        persona.comingSoon ? 1 : 0,
        persona.psychology,
        JSON.stringify(persona.dialogues),
        now,
      ]
    );
  }

  for (const exercise of EXERCISES) {
    await db.runAsync(
      `INSERT INTO exercises (
        id, name, muscle_group, equipment,
        media_image_key, media_video_key, instructions_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        muscle_group = excluded.muscle_group,
        equipment = excluded.equipment,
        media_image_key = excluded.media_image_key,
        media_video_key = excluded.media_video_key,
        instructions_json = excluded.instructions_json,
        updated_at = excluded.updated_at`,
      [
        exercise.id,
        exercise.name,
        exercise.muscleGroup,
        exercise.equipment,
        exercise.mediaImageKey,
        exercise.mediaVideoKey,
        JSON.stringify(exercise.instructions),
        now,
      ]
    );
  }

  for (const workout of WORKOUT_TEMPLATES) {
    await db.runAsync(
      `INSERT INTO workout_templates (
        id, persona_id, title, description, difficulty,
        estimated_minutes, reward_fitcoins, reward_xp, order_index, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        persona_id = excluded.persona_id,
        title = excluded.title,
        description = excluded.description,
        difficulty = excluded.difficulty,
        estimated_minutes = excluded.estimated_minutes,
        reward_fitcoins = excluded.reward_fitcoins,
        reward_xp = excluded.reward_xp,
        order_index = excluded.order_index,
        updated_at = excluded.updated_at`,
      [
        workout.id,
        workout.personaId,
        workout.title,
        workout.description,
        workout.difficulty,
        workout.estimatedMinutes,
        workout.rewardFitCoins,
        workout.rewardXp,
        workout.orderIndex,
        now,
      ]
    );

    await db.runAsync('DELETE FROM workout_exercises WHERE workout_id = ?', [
      workout.id,
    ]);

    for (let index = 0; index < workout.exercises.length; index += 1) {
      const item = workout.exercises[index];
      await db.runAsync(
        `INSERT INTO workout_exercises (
          id, workout_id, exercise_id, order_index,
          sets, reps, duration_seconds, rest_seconds, persona_tip
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          workout.id,
          item.exerciseId,
          index + 1,
          item.sets,
          item.reps ?? null,
          item.durationSeconds ?? null,
          item.restSeconds,
          item.personaTip,
        ]
      );
    }
  }
}

export async function ensureDefaultUser(db, now = new Date().toISOString()) {
  let existingUser = await db.getFirstAsync(
    'SELECT id FROM user_profile LIMIT 1'
  );

  let userId = existingUser?.id;

  if (!userId) {
    userId = generateId();
    await db.runAsync(
      `INSERT INTO user_profile (
        id, display_name, active_persona_id, fitcoins_balance,
        total_xp, current_streak, best_streak, last_workout_date,
        updated_at, sync_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        DEFAULT_DISPLAY_NAME,
        DEFAULT_PERSONA_ID,
        0,
        0,
        0,
        0,
        null,
        now,
        'pending',
      ]
    );
  }

  const freePersonas = PERSONAS.filter(
    (persona) => persona.unlockCost === 0 && !persona.comingSoon
  );

  for (const persona of freePersonas) {
    await db.runAsync(
      `INSERT OR IGNORE INTO unlocked_personas (
        id, user_id, persona_id, unlocked_at, updated_at, sync_status
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [generateId(), userId, persona.id, now, now, 'pending']
    );
  }

  return userId;
}
