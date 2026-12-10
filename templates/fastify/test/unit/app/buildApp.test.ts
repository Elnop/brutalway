import assert from 'node:assert/strict';
import { describe, it, mock } from 'node:test';
import * as openDatabaseDouble from '#test-support/mocks/features/database/openDatabase.ts';

mock.module('#src/features/database/openDatabase.ts', { exports: { ...openDatabaseDouble } });
const { buildApp } = await import('#src/app/buildApp.ts');

describe('buildApp', () => {
  it('serves the OpenAPI document and the Swagger UI on a doubled database', async () => {
    const app = await buildApp({ databasePath: '/missing/todos.db', logLevel: 'silent' });
    const spec = await app.inject({ method: 'GET', url: '/docs/json' });
    assert.deepEqual(
      Object.keys(spec.json<{ paths: Record<string, unknown> }>().paths).toSorted(),
      ['/stats', '/todos', '/todos/completed', '/todos/{id}'],
    );
    const ui = await app.inject({ method: 'GET', url: '/docs/' });
    assert.equal(ui.statusCode, 200);
    assert.match(ui.body, /Todos API/u);
    await app.close();
  });
});
