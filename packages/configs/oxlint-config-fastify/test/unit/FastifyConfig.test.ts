import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { lintFixture } from '@brutalway/lint-utils/lintFixture';

describe('fastifyConfig', () => {
  it('checks env, dependencies, async handlers, fetch, schemas and routes placement', () => {
    assert.deepEqual(lintFixture(fileURLToPath(new URL('../../fixtures', import.meta.url))), [
      'features/list/listRoutes.ts:6 fastify-conventions(no-restricted-syntax)',
      'features/list/listRoutes.ts:8 fastify-conventions(no-restricted-syntax)',
      'features/sync/syncHelper.ts:2 eslint(no-restricted-globals)',
      'helper.ts:1 export-placement(no-restricted-syntax)',
      'port.ts:2 fastify-conventions(no-restricted-syntax)',
      'relative.ts:1 eslint(no-restricted-imports)',
      'shared/todos/todosRoutes.ts:1 check-file(filename-blocklist)',
      'shared/todos/TodosSchemas.ts:6 export-placement(no-restricted-syntax)',
    ]);
  });
});
