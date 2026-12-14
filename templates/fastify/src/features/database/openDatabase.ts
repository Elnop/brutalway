import { DatabaseSync } from 'node:sqlite';
import type { Database } from '#src/features/database/DatabaseTypes.ts';

export function openDatabase(path: string): Database {
  const database = new DatabaseSync(path);
  database.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  return database;
}
