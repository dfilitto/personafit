import { WORKOUT_REWARD_TIERS } from '../../../domain/gamification';
import { resolveExerciseMedia } from '../../media/mediaResolver';
import { PRESET_AVATARS, resolveUserAvatarSource } from '../avatars';
import { EXERCISES, getExerciseById } from '../exercises';
import { PERSONAS } from '../personas';
import { getWorkoutsByPersonaId, WORKOUT_TEMPLATES } from '../workouts';

describe('shared catalog integrity', () => {
  it('defines unique exercise IDs with instructions and media keys', () => {
    const ids = new Set();

    EXERCISES.forEach((exercise) => {
      expect(ids.has(exercise.id)).toBe(false);
      ids.add(exercise.id);

      expect(exercise.name.length).toBeGreaterThan(0);
      expect(exercise.muscleGroup.length).toBeGreaterThan(0);
      expect(exercise.mediaImageKey.length).toBeGreaterThan(0);
      expect(exercise.mediaVideoKey.length).toBeGreaterThan(0);
      expect(exercise.instructions.length).toBeGreaterThanOrEqual(3);

      const media = resolveExerciseMedia(exercise);
      expect(media.imageKey).toBe(exercise.mediaImageKey);
      expect(media.videoKey).toBe(exercise.mediaVideoKey);
      expect(media.hasLocalImage).toBe(true);
      expect(media.imageSource).toBeTruthy();
      expect(typeof media.placeholderIcon).toBe('string');
    });
  });

  it('provides 6 unique preset athlete avatars and resolves custom URIs cleanly', () => {
    expect(PRESET_AVATARS).toHaveLength(6);
    const ids = new Set();
    PRESET_AVATARS.forEach((avatar) => {
      expect(ids.has(avatar.id)).toBe(false);
      ids.add(avatar.id);
      expect(avatar.source).toBeTruthy();
    });

    expect(
      resolveUserAvatarSource({
        avatarType: 'custom',
        avatarValue: 'file:///photo.jpg',
      })
    ).toEqual({ uri: 'file:///photo.jpg' });
  });

  it('provides animated visual guides and YouTube video metadata for all 26 exercises', () => {
    EXERCISES.forEach((exercise) => {
      const media = resolveExerciseMedia(exercise);
      expect(media.hasStepVisuals).toBe(true);
      expect(media.guideStripSource).toBeTruthy();
      expect(media.hasYouTubeVideo).toBe(true);
      expect(media.youtube.videoId).toBeTruthy();
    });
  });

  it('provides at least 3 real workouts for each of the 4 MVP personas', () => {
    const mvpPersonas = PERSONAS.filter((persona) => !persona.comingSoon);
    expect(mvpPersonas).toHaveLength(4);

    mvpPersonas.forEach((persona) => {
      const workouts = getWorkoutsByPersonaId(persona.id);
      expect(workouts.length).toBeGreaterThanOrEqual(3);
    });
  });

  it('ensures every workout references valid personas, valid exercises, and consistent reward tiers', () => {
    const personaIds = new Set(PERSONAS.map((persona) => persona.id));
    const workoutIds = new Set();
    const exerciseItemIds = new Set();

    WORKOUT_TEMPLATES.forEach((workout) => {
      expect(workoutIds.has(workout.id)).toBe(false);
      workoutIds.add(workout.id);
      expect(personaIds.has(workout.personaId)).toBe(true);

      const tier = WORKOUT_REWARD_TIERS[workout.difficulty];
      expect(tier).toBeDefined();
      expect(workout.rewardFitCoins).toBe(tier.fitCoins);
      expect(workout.rewardXp).toBe(tier.xp);
      expect(workout.exercises.length).toBeGreaterThanOrEqual(4);

      workout.exercises.forEach((item) => {
        expect(exerciseItemIds.has(item.id)).toBe(false);
        exerciseItemIds.add(item.id);
        expect(getExerciseById(item.exerciseId)).not.toBeNull();
        expect(item.sets).toBeGreaterThan(0);
        expect(Boolean(item.reps) || Boolean(item.durationSeconds)).toBe(true);
        expect(item.restSeconds).toBeGreaterThan(0);
        expect(item.personaTip.length).toBeGreaterThan(0);
      });
    });
  });

  it('reuses core exercises across multiple personas instead of duplicating them', () => {
    const personasByExercise = new Map();

    WORKOUT_TEMPLATES.forEach((workout) => {
      workout.exercises.forEach((item) => {
        if (!personasByExercise.has(item.exerciseId)) {
          personasByExercise.set(item.exerciseId, new Set());
        }
        personasByExercise.get(item.exerciseId).add(workout.personaId);
      });
    });

    // Core exercises like agachamento_livre and flexao_braco are shared across personas
    expect(personasByExercise.get('agachamento_livre').size).toBeGreaterThanOrEqual(3);
    expect(personasByExercise.get('flexao_braco').size).toBeGreaterThanOrEqual(3);
    expect(personasByExercise.get('prancha_isometrica').size).toBeGreaterThanOrEqual(3);
  });
});
