const { DatabaseSync } = require('node:sqlite');

/**
 * In-memory SQLite adapter matching the async subset of expo-sqlite's
 * SQLiteDatabase API used across migrations, seed, and repositories.
 */
export function createInMemoryTestDatabase() {
  const nativeDb = new DatabaseSync(':memory:');

  function normalizeParams(params) {
    if (params.length === 0) {
      return [];
    }
    if (params.length === 1 && Array.isArray(params[0])) {
      return params[0];
    }
    return params;
  }

  const db = {
    async execAsync(source) {
      nativeDb.exec(source);
    },

    async runAsync(source, ...params) {
      const stmt = nativeDb.prepare(source);
      const bound = normalizeParams(params);
      const result = stmt.run(...bound);
      return {
        changes: Number(result.changes ?? 0),
        lastInsertRowId: Number(result.lastInsertRowid ?? 0),
      };
    },

    async getFirstAsync(source, ...params) {
      const stmt = nativeDb.prepare(source);
      const bound = normalizeParams(params);
      const row = stmt.get(...bound);
      return row ? { ...row } : null;
    },

    async getAllAsync(source, ...params) {
      const stmt = nativeDb.prepare(source);
      const bound = normalizeParams(params);
      return stmt.all(...bound).map((row) => ({ ...row }));
    },

    async withTransactionAsync(task) {
      nativeDb.exec('BEGIN IMMEDIATE');
      try {
        await task();
        nativeDb.exec('COMMIT');
      } catch (error) {
        nativeDb.exec('ROLLBACK');
        throw error;
      }
    },

    close() {
      nativeDb.close();
    },
  };

  return db;
}
