import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

import Database from 'better-sqlite3';

import { db, setDatabaseConnection, sqlite } from '../db/index.js';
import { books, users } from '../db/schema.js';

export const resetTestDatabase = () => {
  sqlite.close();

  const tempDir = mkdtempSync(join(tmpdir(), 'library-api-test-'));
  const databasePath = join(tempDir, 'test.db');
  const database = new Database(databasePath);
  const migrationFiles = readdirSync(new URL('../../drizzle/', import.meta.url))
    .filter((file) => file.endsWith('.sql'))
    .sort();

  setDatabaseConnection(database);

  for (const migrationFile of migrationFiles) {
    const sql = readFileSync(new URL(`../../drizzle/${migrationFile}`, import.meta.url), 'utf8');
    database.exec(sql);
  }

  return () => {
    sqlite.close();
    rmSync(tempDir, { recursive: true, force: true });
  };
};

export const seedUsers = () => {
  db.insert(users)
    .values([
      { username: 'admin', passwordHash: 'hashed-admin', role: 'ADMIN' },
      { username: 'staff', passwordHash: 'hashed-staff', role: 'STAFF' },
      { username: 'user', passwordHash: 'hashed-user', role: 'USER' },
    ])
    .run();
};

export const seedBooks = () => {
  db.insert(books)
    .values([
      {
        title: 'Clean Architecture',
        author: 'Robert C. Martin',
        isbn: '9784048930650',
        publishedYear: 2018,
        description: 'Architecture sample',
      },
      {
        title: 'Real World HTTP',
        author: 'Fumitaka Osawa',
        isbn: '9784873119038',
        publishedYear: 2017,
        description: 'HTTP sample',
      },
    ])
    .run();
};
