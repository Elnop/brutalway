import assert from 'node:assert/strict';
import { describe, it, mock } from 'node:test';
import * as openDatabaseDouble from '#test-support/mocks/features/database/openDatabase.ts';

mock.module('#src/features/database/openDatabase.ts', { exports: { ...openDatabaseDouble } });
const { buildApp } = await import('#src/app/buildApp.ts');

describe('buildApp', () => {
  it('answers 404 on a route nobody registered', async () => {
    const app = await buildApp({ databasePath: '/missing/todos.db', logLevel: 'silent' });
    assert.equal((await app.inject({ method: 'GET', url: '/' })).statusCode, 404);
    await app.close();
  });
});
