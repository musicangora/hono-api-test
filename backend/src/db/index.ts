import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';

import { env } from '../config';
import * as schema from './schema';

export type AppDatabase = BetterSQLite3Database<typeof schema>;

const configureDatabase = (database: Database.Database) => {
  database.pragma('foreign_keys = ON');
  database.pragma('journal_mode = WAL');
};

export let sqlite = new Database(env.DATABASE_URL);
configureDatabase(sqlite);

export let db: AppDatabase = drizzle(sqlite, { schema });

export const setDatabaseConnection = (database: Database.Database) => {
  configureDatabase(database);
  sqlite = database;
  db = drizzle(database, { schema });
};
