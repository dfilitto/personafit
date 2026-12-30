import { EXERCISES } from '../../catalog/exercises';
import { PERSONAS } from '../../catalog/personas';
import { WORKOUT_TEMPLATES } from '../../catalog/workouts';
import {
  addBodyMeasurement,
  completeOnboarding,
  completeWorkoutSession,
  deleteBodyMeasurement,
  getAchievementsWithProgress,
  getAllExercises,
  getBodyMeasurements,
  getFitCoinTransactions,
  getPersonasWithStatus,
  getUnlockedPersonaIds,
  getUserProfile,
  getUserStats,
  getWorkoutDetail,
  getWorkoutHistory,
  getWorkoutsByPersona,
  resetOnboarding,
  setActivePersona,
  unlockPersona,
  updateDisplayName,
  updateUserAvatar,
  updateUserProfile,
} from '../../repositories';
import { initializeDatabase } from '../initializeDatabase';
import { LATEST_SCHEMA_VERSION, MIGRATIONS } from '../schema';
import { createInMemoryTestDatabase } from '../testing/inMemoryDatabase';

describe('SQLite migrations, seed, and local repositories', () => {
  let db;

  beforeEach(async () => {
    db = createInMemoryTestDatabase();
    await initializeDatabase(db);
  });

  afterEach(() => {
    db.close();
  });

  describe('initializeDatabase & migrations', () => {
    it('creates schema at latest version and seeds full catalog plus default user', async () => {
      const version = await db.getFirstAsync('PRAGMA user_version');
      expect(version.user_version).toBe(LATEST_SCHEMA_VERSION);

      const profile = await getUserProfile(db);
      expect(profile).not.toBeNull();
      expect(profile.displayName).toBe('Atleta');
      expect(profile.activePersonaId).toBe('ze_piquenique');
      expect(profile.onboardingCompleted).toBe(false);
      expect(profile.fitCoinsBalance).toBe(0);
      expect(profile.totalXp).toBe(0);
      expect(profile.syncStatus).toBe('pending');

      const unlockedIds = await getUnlockedPersonaIds(db, profile.id);
      expect(unlockedIds).toEqual(['ze_piquenique']);

      const personas = await getPersonasWithStatus(db, profile.id);
      expect(personas).toHaveLength(PERSONAS.length);

      const exercises = await getAllExercises(db);
      expect(exercises).toHaveLength(EXERCISES.length);

      const workoutCountRow = await db.getFirstAsync(
        'SELECT COUNT(*) AS total FROM workout_templates'
      );
      expect(workoutCountRow.total).toBe(WORKOUT_TEMPLATES.length);
    });

    it('upgrades an existing v1 database to v2 without losing user data', async () => {
      const legacyDb = createInMemoryTestDatabase();
      try {
        await legacyDb.execAsync(
          'PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;'
        );
        await MIGRATIONS[0].up(legacyDb);
        await legacyDb.execAsync('PRAGMA user_version = 1');

        const now = '2026-12-20T10:00:00.000Z';
        await legacyDb.runAsync(
          `INSERT INTO personas (
            id, name, title, style, difficulty, accent_color,
            unlock_cost, coming_soon, psychology, dialogue_json, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            'ze_piquenique',
            'Zé Piquenique',
            'O Urso Tranquilão',
            'Leve',
            'Iniciante',
            '#22C55E',
            0,
            0,
            'Bonachão',
            '{}',
            now,
          ]
        );
        await legacyDb.runAsync(
          `INSERT INTO user_profile (
            id, display_name, active_persona_id, fitcoins_balance,
            total_xp, current_streak, best_streak, last_workout_date,
            updated_at, sync_status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            'legacy-user-1',
            'Danilo',
            'ze_piquenique',
            120,
            300,
            2,
            2,
            '2026-12-20',
            now,
            'pending',
          ]
        );

        await initializeDatabase(legacyDb);

        const version = await legacyDb.getFirstAsync('PRAGMA user_version');
        expect(version.user_version).toBe(LATEST_SCHEMA_VERSION);

        const upgradedProfile = await getUserProfile(legacyDb);
        expect(upgradedProfile.id).toBe('legacy-user-1');
        expect(upgradedProfile.displayName).toBe('Danilo');
        expect(upgradedProfile.fitCoinsBalance).toBe(120);
        expect(upgradedProfile.onboardingCompleted).toBe(false);
        expect(upgradedProfile.fitnessGoal).toBe('saude');
        expect(upgradedProfile.experienceLevel).toBe('iniciante');
        expect(upgradedProfile.weeklyGoalDays).toBe(3);

        const achievements = await getAchievementsWithProgress(
          legacyDb,
          'legacy-user-1'
        );
        expect(achievements.totalCount).toBeGreaterThanOrEqual(8);
      } finally {
        legacyDb.close();
      }
    });

    it('is idempotent on repeated initialization and preserves user progress', async () => {
      const profileBefore = await getUserProfile(db);
      await updateDisplayName(db, profileBefore.id, 'Danilo');

      await initializeDatabase(db);

      const profileAfter = await getUserProfile(db);
      expect(profileAfter.id).toBe(profileBefore.id);
      expect(profileAfter.displayName).toBe('Danilo');

      const userCount = await db.getFirstAsync(
        'SELECT COUNT(*) AS total FROM user_profile'
      );
      expect(userCount.total).toBe(1);
    });

    it('rejects databases with a newer unsupported schema version', async () => {
      await db.execAsync(`PRAGMA user_version = ${LATEST_SCHEMA_VERSION + 5}`);
      await expect(initializeDatabase(db)).rejects.toThrow(
        /mais recente que o suportado/i
      );
    });
  });

  describe('onboarding & profile', () => {
    it('completes and resets onboarding cleanly', async () => {
      const profile = await getUserProfile(db);
      expect(profile.onboardingCompleted).toBe(false);

      const finished = await completeOnboarding(db, {
        userId: profile.id,
        displayName: 'Danilo',
        activePersonaId: 'ze_piquenique',
      });
      expect(finished.onboardingCompleted).toBe(true);
      expect(finished.displayName).toBe('Danilo');

      const reset = await resetOnboarding(db, profile.id);
      expect(reset.onboardingCompleted).toBe(false);
      expect(reset.displayName).toBe('Danilo');
    });

    it('updates full athlete profile data and computes BMI', async () => {
      const profile = await getUserProfile(db);

      const updated = await updateUserProfile(db, profile.id, {
        displayName: 'Danilo',
        fitnessGoal: 'hipertrofia',
        experienceLevel: 'intermediario',
        weeklyGoalDays: 5,
        age: '34',
        heightCm: '178',
        weightKg: '78,5',
      });

      expect(updated.displayName).toBe('Danilo');
      expect(updated.fitnessGoal).toBe('hipertrofia');
      expect(updated.experienceLevel).toBe('intermediario');
      expect(updated.weeklyGoalDays).toBe(5);
      expect(updated.age).toBe(34);
      expect(updated.heightCm).toBe(178);
      expect(updated.weightKg).toBe(78.5);
      expect(updated.bmi).toEqual({
        value: 24.8,
        formatted: '24,8',
        category: 'Peso adequado',
        tone: 'success',
      });

      // Saving a new weight from profile also logs an automatic body measurement
      const autoMeasurements = await getBodyMeasurements(db, profile.id);
      expect(autoMeasurements).toHaveLength(1);
      expect(autoMeasurements[0].weightKg).toBe(78.5);
      expect(autoMeasurements[0].bmi).toBe(24.8);
    });

    it('updates preset and custom athlete avatars', async () => {
      const profile = await getUserProfile(db);
      expect(profile.avatarType).toBe('preset');
      expect(profile.avatarValue).toBe('atleta_corredor');

      const withPreset = await updateUserAvatar(db, profile.id, {
        avatarType: 'preset',
        avatarValue: 'atleta_forca',
      });
      expect(withPreset.avatarType).toBe('preset');
      expect(withPreset.avatarValue).toBe('atleta_forca');

      const withCustom = await updateUserAvatar(db, profile.id, {
        avatarType: 'custom',
        avatarValue: 'file:///user/photo.jpg',
      });
      expect(withCustom.avatarType).toBe('custom');
      expect(withCustom.avatarValue).toBe('file:///user/photo.jpg');
    });

    it('records, lists with deltas, and deletes body measurements', async () => {
      const profile = await getUserProfile(db);

      const m1 = await addBodyMeasurement(db, {
        userId: profile.id,
        weightKg: 82.0,
        heightCm: 180,
        waistCm: 88,
        note: 'Início',
        recordedAt: '2026-12-01T09:00:00.000Z',
      });
      const m2 = await addBodyMeasurement(db, {
        userId: profile.id,
        weightKg: 80.5,
        waistCm: 86.5,
        chestCm: 100,
        armCm: 36,
        hipCm: 97,
        note: 'Duas semanas depois',
        recordedAt: '2026-12-15T09:00:00.000Z',
      });

      const list = await getBodyMeasurements(db, profile.id);
      expect(list).toHaveLength(2);
      expect(list[0].id).toBe(m2.id);
      expect(list[0].deltaWeightKg).toBe(-1.5);
      expect(list[0].bmi).toBe(24.8);
      expect(list[1].id).toBe(m1.id);
      expect(list[1].deltaWeightKg).toBeNull();

      const profileAfter = await getUserProfile(db);
      expect(profileAfter.weightKg).toBe(80.5);
      expect(profileAfter.heightCm).toBe(180);

      await deleteBodyMeasurement(db, profile.id, m2.id);
      const afterDelete = await getBodyMeasurements(db, profile.id);
      expect(afterDelete).toHaveLength(1);
      expect(afterDelete[0].id).toBe(m1.id);

      const profileReverted = await getUserProfile(db);
      expect(profileReverted.weightKg).toBe(82.0);
    });
  });

  describe('catalogRepository', () => {
    it('returns workouts ordered for a persona and hydrates full exercise details', async () => {
      const workouts = await getWorkoutsByPersona(db, 'carecama');
      expect(workouts).toHaveLength(3);
      expect(workouts[0].id).toBe('cr_rotina_nivel_1');
      expect(workouts[2].id).toBe('cr_desafio_100');

      const detail = await getWorkoutDetail(db, 'cr_desafio_100');
      expect(detail).not.toBeNull();
      expect(detail.exercises).toHaveLength(4);
      expect(detail.exercises[0].exercise.id).toBe('flexao_braco');
      expect(detail.exercises[0].sets).toBe(4);
      expect(detail.exercises[0].reps).toBe(25);
      expect(detail.exercises[0].exercise.instructions.length).toBeGreaterThan(0);
      expect(detail.exercises[0].exercise.media.imageKey).toBe(
        'exercise_flexao_braco_img'
      );
    });
  });

  describe('workoutSessionRepository, achievements & userRepository flow', () => {
    it('awards workout rewards, unlocks achievements, and supports unlocking personas', async () => {
      const profile = await getUserProfile(db);

      // Day 1: 50 base + 30 first persona = 80 FC + first_workout achievement (+25 FC) = 105 FC
      const day1 = await completeWorkoutSession(db, {
        userId: profile.id,
        workoutId: 'zp_despertar_parque',
        durationSeconds: 720,
        completedAt: '2026-12-26T10:00:00.000Z',
      });
      expect(day1.rewards.fitCoins).toBe(80);
      expect(day1.rewards.xp).toBe(160);
      expect(day1.rewards.bonusesApplied).toEqual(['first_persona_workout']);
      expect(day1.newlyUnlockedAchievements.map((a) => a.id)).toEqual([
        'first_workout',
      ]);
      expect(day1.achievementRewards).toEqual({ fitCoins: 25, xp: 50 });
      expect(day1.newBalance).toBe(105);
      expect(day1.streak).toBe(1);

      // Day 2: 50 base FC, no new achievements -> balance 155
      const day2 = await completeWorkoutSession(db, {
        userId: profile.id,
        workoutId: 'zp_caminhada_cesta',
        durationSeconds: 900,
        completedAt: '2026-12-27T10:00:00.000Z',
      });
      expect(day2.rewards.fitCoins).toBe(50);
      expect(day2.newlyUnlockedAchievements).toEqual([]);
      expect(day2.newBalance).toBe(155);
      expect(day2.streak).toBe(2);

      // Day 3: 50 base + 40 streak_3 = 90 FC + streak_3 achievement (+40 FC) -> balance 285
      const day3 = await completeWorkoutSession(db, {
        userId: profile.id,
        workoutId: 'zp_espreguicada_sombra',
        durationSeconds: 600,
        completedAt: '2026-12-28T10:00:00.000Z',
      });
      expect(day3.rewards.fitCoins).toBe(90);
      expect(day3.rewards.bonusesApplied).toEqual(['streak_3']);
      expect(day3.newlyUnlockedAchievements.map((a) => a.id)).toEqual([
        'streak_3',
      ]);
      expect(day3.newBalance).toBe(285);
      expect(day3.streak).toBe(3);

      const history = await getWorkoutHistory(db, profile.id);
      expect(history).toHaveLength(3);
      expect(history[0].workoutId).toBe('zp_espreguicada_sombra');

      const stats = await getUserStats(db, profile.id);
      expect(stats.totalWorkouts).toBe(3);
      expect(stats.totalMinutes).toBe(37);
      expect(stats.totalFitCoinsEarned).toBe(285);
      expect(stats.currentStreak).toBe(3);
      expect(stats.bestStreak).toBe(3);

      // Locked persona cannot be activated directly
      await expect(
        setActivePersona(db, profile.id, 'ze_chorao')
      ).rejects.toThrow(/desbloqueada/i);

      // Unlock Zé Chorão (150 FC): 285 - 150 = 135 + unlock_2_personas achievement (+30 FC) = 165 FC
      const unlockResult = await unlockPersona(db, profile.id, 'ze_chorao');
      expect(unlockResult.unlocked).toBe(true);
      expect(unlockResult.personaId).toBe('ze_chorao');
      expect(unlockResult.newlyUnlockedAchievements.map((a) => a.id)).toEqual([
        'unlock_2_personas',
      ]);
      expect(unlockResult.remainingBalance).toBe(165);

      const updatedProfile = await setActivePersona(db, profile.id, 'ze_chorao');
      expect(updatedProfile.activePersonaId).toBe('ze_chorao');
      expect(updatedProfile.fitCoinsBalance).toBe(165);

      // Insufficient FitCoins for Carecama (400)
      const blockedCarecama = await unlockPersona(db, profile.id, 'carecama');
      expect(blockedCarecama).toEqual({
        unlocked: false,
        reason: 'insufficient_fitcoins',
        missingFitCoins: 235,
      });

      // Coming soon guard for Trevo Negro
      const blockedTrevo = await unlockPersona(db, profile.id, 'trevo_negro');
      expect(blockedTrevo).toEqual({
        unlocked: false,
        reason: 'coming_soon',
        missingFitCoins: 0,
      });

      const achievementsSummary = await getAchievementsWithProgress(
        db,
        profile.id
      );
      expect(achievementsSummary.unlockedCount).toBe(3);

      const transactions = await getFitCoinTransactions(db, profile.id);
      expect(transactions.length).toBeGreaterThanOrEqual(6);
    });
  });
});
