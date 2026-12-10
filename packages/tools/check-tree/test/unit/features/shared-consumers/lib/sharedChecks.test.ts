import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sharedChecks } from '#src/features/shared-consumers/lib/sharedChecks.ts';

describe('sharedChecks', () => {
  it('a test of the folder next to a nested checked folder is not a consumer', () => {
    const modules = [
      {
        source: 'packages/x/test/unit/shared/features/dates/formatDate.test.ts',
        imports: ['packages/x/src/shared/features/dates/formatDate.ts'],
        runtimeImports: ['packages/x/src/shared/features/dates/formatDate.ts'],
      },
      {
        source: 'packages/x/src/shared/features/dates/formatDate.ts',
        imports: [],
        runtimeImports: [],
      },
    ];
    assert.deepEqual(sharedChecks('packages/x/src', modules), []);
  });
});
