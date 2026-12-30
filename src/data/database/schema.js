export const DATABASE_NAME = 'personafit.db';
export const LATEST_SCHEMA_VERSION = 4;

export const MIGRATIONS = [
  {
    version: 1,
    async up(db) {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS personas (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          title TEXT NOT NULL,
          style TEXT NOT NULL,
          difficulty TEXT NOT NULL,
          accent_color TEXT NOT NULL,
          unlock_cost INTEGER NOT NULL DEFAULT 0,
          coming_soon INTEGER NOT NULL DEFAULT 0,
          psychology TEXT NOT NULL,
          dialogue_json TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS exercises (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          muscle_group TEXT NOT NULL,
          equipment TEXT NOT NULL,
          media_image_key TEXT NOT NULL,
          media_video_key TEXT NOT NULL,
          instructions_json TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS workout_templates (
          id TEXT PRIMARY KEY NOT NULL,
          persona_id TEXT NOT NULL,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          difficulty TEXT NOT NULL,
          estimated_minutes INTEGER NOT NULL,
          reward_fitcoins INTEGER NOT NULL,
          reward_xp INTEGER NOT NULL,
          order_index INTEGER NOT NULL DEFAULT 0,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS workout_exercises (
          id TEXT PRIMARY KEY NOT NULL,
          workout_id TEXT NOT NULL,
          exercise_id TEXT NOT NULL,
          order_index INTEGER NOT NULL,
          sets INTEGER NOT NULL,
          reps INTEGER,
          duration_seconds INTEGER,
          rest_seconds INTEGER NOT NULL,
          persona_tip TEXT NOT NULL,
          FOREIGN KEY (workout_id) REFERENCES workout_templates(id) ON DELETE CASCADE,
          FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE RESTRICT
        );

        CREATE TABLE IF NOT EXISTS user_profile (
          id TEXT PRIMARY KEY NOT NULL,
          display_name TEXT NOT NULL,
          active_persona_id TEXT NOT NULL,
          fitcoins_balance INTEGER NOT NULL DEFAULT 0,
          total_xp INTEGER NOT NULL DEFAULT 0,
          current_streak INTEGER NOT NULL DEFAULT 0,
          best_streak INTEGER NOT NULL DEFAULT 0,
          last_workout_date TEXT,
          updated_at TEXT NOT NULL,
          sync_status TEXT NOT NULL DEFAULT 'pending',
          FOREIGN KEY (active_persona_id) REFERENCES personas(id)
        );

        CREATE TABLE IF NOT EXISTS unlocked_personas (
          id TEXT PRIMARY KEY NOT NULL,
          user_id TEXT NOT NULL,
          persona_id TEXT NOT NULL,
          unlocked_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          sync_status TEXT NOT NULL DEFAULT 'pending',
          UNIQUE (user_id, persona_id),
          FOREIGN KEY (user_id) REFERENCES user_profile(id) ON DELETE CASCADE,
          FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE RESTRICT
        );

        CREATE TABLE IF NOT EXISTS workout_sessions (
          id TEXT PRIMARY KEY NOT NULL,
          user_id TEXT NOT NULL,
          workout_id TEXT NOT NULL,
          persona_id TEXT NOT NULL,
          earned_fitcoins INTEGER NOT NULL,
          earned_xp INTEGER NOT NULL,
          duration_seconds INTEGER NOT NULL,
          completed_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          sync_status TEXT NOT NULL DEFAULT 'pending',
          FOREIGN KEY (user_id) REFERENCES user_profile(id) ON DELETE CASCADE,
          FOREIGN KEY (workout_id) REFERENCES workout_templates(id) ON DELETE RESTRICT,
          FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE RESTRICT
        );

        CREATE TABLE IF NOT EXISTS fitcoin_transactions (
          id TEXT PRIMARY KEY NOT NULL,
          user_id TEXT NOT NULL,
          amount INTEGER NOT NULL,
          type TEXT NOT NULL,
          reference_id TEXT,
          description TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          sync_status TEXT NOT NULL DEFAULT 'pending',
          FOREIGN KEY (user_id) REFERENCES user_profile(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_workout_templates_persona
          ON workout_templates (persona_id, order_index);

        CREATE INDEX IF NOT EXISTS idx_workout_exercises_workout
          ON workout_exercises (workout_id, order_index);

        CREATE INDEX IF NOT EXISTS idx_unlocked_personas_user
          ON unlocked_personas (user_id);

        CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_completed
          ON workout_sessions (user_id, completed_at DESC);

        CREATE INDEX IF NOT EXISTS idx_fitcoin_transactions_user_created
          ON fitcoin_transactions (user_id, created_at DESC);
      `);
    },
  },
  {
    version: 2,
    async up(db) {
      await db.execAsync(`
        ALTER TABLE user_profile
          ADD COLUMN onboarding_completed INTEGER NOT NULL DEFAULT 0;

        CREATE TABLE IF NOT EXISTS user_achievements (
          id TEXT PRIMARY KEY NOT NULL,
          user_id TEXT NOT NULL,
          achievement_id TEXT NOT NULL,
          unlocked_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          sync_status TEXT NOT NULL DEFAULT 'pending',
          UNIQUE (user_id, achievement_id),
          FOREIGN KEY (user_id) REFERENCES user_profile(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_user_achievements_user
          ON user_achievements (user_id, unlocked_at DESC);
      `);
    },
  },
  {
    version: 3,
    async up(db) {
      await db.execAsync(`
        ALTER TABLE user_profile
          ADD COLUMN fitness_goal TEXT NOT NULL DEFAULT 'saude';

        ALTER TABLE user_profile
          ADD COLUMN experience_level TEXT NOT NULL DEFAULT 'iniciante';

        ALTER TABLE user_profile
          ADD COLUMN weekly_goal_days INTEGER NOT NULL DEFAULT 3;

        ALTER TABLE user_profile
          ADD COLUMN age INTEGER;

        ALTER TABLE user_profile
          ADD COLUMN height_cm INTEGER;

        ALTER TABLE user_profile
          ADD COLUMN weight_kg REAL;
      `);
    },
  },
  {
    version: 4,
    async up(db) {
      await db.execAsync(`
        ALTER TABLE user_profile
          ADD COLUMN avatar_type TEXT NOT NULL DEFAULT 'preset';

        ALTER TABLE user_profile
          ADD COLUMN avatar_value TEXT NOT NULL DEFAULT 'atleta_corredor';

        CREATE TABLE IF NOT EXISTS body_measurements (
          id TEXT PRIMARY KEY NOT NULL,
          user_id TEXT NOT NULL,
          recorded_at TEXT NOT NULL,
          weight_kg REAL NOT NULL,
          height_cm INTEGER,
          bmi REAL,
          waist_cm REAL,
          chest_cm REAL,
          arm_cm REAL,
          hip_cm REAL,
          note TEXT,
          updated_at TEXT NOT NULL,
          sync_status TEXT NOT NULL DEFAULT 'pending',
          FOREIGN KEY (user_id) REFERENCES user_profile(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_body_measurements_user_recorded
          ON body_measurements (user_id, recorded_at DESC);
      `);
    },
  },
];
