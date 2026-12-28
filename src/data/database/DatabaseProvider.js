import { SQLiteProvider } from 'expo-sqlite';

import { initializeDatabase } from './initializeDatabase';
import { DATABASE_NAME } from './schema';

export function DatabaseProvider({ children }) {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={initializeDatabase}>
      {children}
    </SQLiteProvider>
  );
}
