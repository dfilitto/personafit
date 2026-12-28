import { LATEST_SCHEMA_VERSION, MIGRATIONS } from './schema';
import { ensureDefaultUser, seedCatalog } from './seed';

export async function initializeDatabase(db) {
  // Connection settings must run outside the migration transaction.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const versionRow = await db.getFirstAsync('PRAGMA user_version');
  if (versionRow === null || typeof versionRow.user_version !== 'number') {
    throw new Error('Não foi possível ler a versão do schema SQLite.');
  }

  const currentVersion = versionRow.user_version;

  if (currentVersion > LATEST_SCHEMA_VERSION) {
    throw new Error(
      `Schema do banco (${currentVersion}) é mais recente que o suportado pelo app (${LATEST_SCHEMA_VERSION}).`
    );
  }

  if (currentVersion < LATEST_SCHEMA_VERSION) {
    await db.withTransactionAsync(async () => {
      for (const migration of MIGRATIONS) {
        if (migration.version > currentVersion) {
          await migration.up(db);
        }
      }
      await db.execAsync(`PRAGMA user_version = ${LATEST_SCHEMA_VERSION}`);
    });
  }

  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await seedCatalog(db, now);
    await ensureDefaultUser(db, now);
  });
}
