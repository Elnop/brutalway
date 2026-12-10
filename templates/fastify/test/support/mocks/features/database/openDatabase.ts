import { DatabaseSync } from 'node:sqlite';
import type * as Real from '#src/features/database/openDatabase.ts';

export function openDatabase(): DatabaseSync {
  return new DatabaseSync(':memory:');
}

openDatabase satisfies typeof Real.openDatabase;
