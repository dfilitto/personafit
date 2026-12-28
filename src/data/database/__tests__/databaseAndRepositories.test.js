import { EXERCISES } from '../../catalog/exercises';
import { PERSONAS } from '../../catalog/personas';
import { WORKOUT_TEMPLATES } from '../../catalog/workouts';
import {
  completeWorkoutSession,
  getAllExercises,
  getFitCoinTransactions,
  getPersonasWithStatus,
  getUnlockedPersonaIds,
  getUserProfile,
  getUserStats,
  getWorkoutDetail,
  getWorkoutHistory,
  getWorkoutsByPersona,
  setActivePersona,
  unlockPersona,
  updateDisplayName,
} from '../../repositories';
import { initializeDatabase } from '../initializeDatabase';
import { LATEST_SCHEMA_VERSION } from '../schema';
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

  describe('workoutSessionRepository & userRepository flow', () => {
    it('awards FitCoins, XP, first-persona bonus, and 3-day streak bonus across days', async () => {
      const profile = await getUserProfile(db);

      // Day 1: Zé Piquenique workout (50 base + 30 first persona = 80 FC; 100 + 60 = 160 XP)
      const day1 = await completeWorkoutSession(db, {
        userId: profile.id,
        workoutId: 'zp_despertar_parque',
        durationSeconds: 720,
        completedAt: '2026-12-26T10:00:00.000Z',
      });
      expect(day1.rewards.fitCoins).toBe(80);
      expect(day1.rewards.xp).toBe(160);
      expect(day1.rewards.bonusesApplied).toEqual(['first_persona_workout']);
      expect(day1.streak).toBe(1);

      // Day 2: Second workout with Zé Piquenique (50 base FC, 100 XP, streak 2)
      const day2 = await completeWorkoutSession(db, {
        userId: profile.id,
        workoutId: 'zp_caminhada_cesta',
        durationSeconds: 900,
        completedAt: '2026-12-27T10:00:00.000Z',
      });
      expect(day2.rewards.fitCoins).toBe(50);
      expect(day2.rewards.xp).toBe(100);
      expect(day2.streak).toBe(2);

      // Day 3: Third consecutive day triggers 3-day streak bonus (+40 FC, +50 XP)
      const day3 = await completeWorkoutSession(db, {
        userId: profile.id,
        workoutId: 'zp_espreguicada_sombra',
        durationSeconds: 600,
        completedAt: '2026-12-28T10:00:00.000Z',
      });
      expect(day3.rewards.fitCoins).toBe(90);
      expect(day3.rewards.xp).toBe(150);
      expect(day3.rewards.bonusesApplied).toEqual(['streak_3']);
      expect(day3.streak).toBe(3);
      expect(day3.newBalance).toBe(220);

      const history = await getWorkoutHistory(db, profile.id);
      expect(history).toHaveLength(3);
      expect(history[0].workoutId).toBe('zp_espreguicada_sombra');

      const stats = await getUserStats(db, profile.id);
      expect(stats.totalWorkouts).toBe(3);
      expect(stats.totalMinutes).toBe(37);
      expect(stats.totalFitCoinsEarned).toBe(220);
      expect(stats.currentStreak).toBe(3);
      expect(stats.bestStreak).toBe(3);

      // Now user has 220 FitCoins -> can unlock Zé Chorão (150 FitCoins)!
      await expect(
        setActivePersona(db, profile.id, 'ze_chorao')
      ).rejects.toThrow(/desbloqueada/i);

      const unlockResult = await unlockPersona(db, profile.id, 'ze_chorao');
      expect(unlockResult).toEqual({
        unlocked: true,
        personaId: 'ze_chorao',
        remainingBalance: 70,
      });

      const updatedProfile = await setActivePersona(db, profile.id, 'ze_chorao');
      expect(updatedProfile.activePersonaId).toBe('ze_chorao');
      expect(updatedProfile.fitCoinsBalance).toBe(70);

      // Insufficient FitCoins for Carecama (400)
      const blockedCarecama = await unlockPersona(db, profile.id, 'carecama');
      expect(blockedCarecama).toEqual({
        unlocked: false,
        reason: 'insufficient_fitcoins',
        missingFitCoins: 330,
      });

      // Coming soon guard for Trevo Negro
      const blockedTrevo = await unlockPersona(db, profile.id, 'trevo_negro');
      expect(blockedTrevo).toEqual({
        unlocked: false,
        reason: 'coming_soon',
        missingFitCoins: 0,
      });

      const transactions = await getFitCoinTransactions(db, profile.id);
      expect(transactions).toHaveLength(4);
      expect(transactions[0].amount).toBe(-150);
      expect(transactions[0].type).toBe('persona_unlock');
    });
  });
});
