import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { testFileOverride } from '#src/features/size-limits/lib/testFileOverride.ts';

describe('testFileOverride', () => {
  it('is empty when none of the concerned rules is active', () => {
    assert.deepEqual(testFileOverride({}), []);
    assert.deepEqual(testFileOverride({ depth: 3, params: 4 }), []);
  });

  it('turns off the active function, variable and file size rules in test files', () => {
    assert.deepEqual(
      testFileOverride({ functionLines: 25, variablesPerFunction: 5, fileLines: 300 }),
      [
        {
          files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', 'test/e2e/**'],
          rules: {
            'max-lines-per-function': 'off',
            'function-size/max-variables': 'off',
            'max-lines': 'off',
          },
        },
      ],
    );
  });

  it('only turns off the rules that are active', () => {
    assert.deepEqual(testFileOverride({ fileLines: 300 })[0]?.rules, { 'max-lines': 'off' });
  });
});
