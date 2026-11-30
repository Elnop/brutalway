import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { lineWidthRules } from '#src/features/size-limits/lib/lineWidthRules.ts';
import { sizeLimitsRules } from '#src/features/size-limits/lib/sizeLimitsRules.ts';
import { testFileOverride } from '#src/features/size-limits/lib/testFileOverride.ts';

const COUNTED = { max: 25, skipBlankLines: true, skipComments: true };

describe('sizeLimitsRules', () => {
  it('has no rule when no limit is set', () => {
    assert.deepEqual(sizeLimitsRules({}), {});
  });

  it('maps each limit to its rule', () => {
    assert.deepEqual(sizeLimitsRules({ functionLines: 25 }), {
      'max-lines-per-function': ['error', COUNTED],
    });
    assert.deepEqual(sizeLimitsRules({ fileLines: 300 }), {
      'max-lines': ['error', { ...COUNTED, max: 300 }],
    });
    assert.deepEqual(sizeLimitsRules({ depth: 3 }), { 'max-depth': ['error', 3] });
    assert.deepEqual(sizeLimitsRules({ nestedCallbacks: 3 }), {
      'max-nested-callbacks': ['error', 3],
    });
    assert.deepEqual(sizeLimitsRules({ params: 4 }), { 'max-params': ['error', 4] });
    assert.deepEqual(sizeLimitsRules({ cognitiveComplexity: 15 }), {
      'sonarjs/cognitive-complexity': ['error', 15],
    });
    assert.deepEqual(sizeLimitsRules({ functionsPerFile: 5 }), {
      'function-size/max-functions': ['error', { max: 5 }],
    });
    assert.deepEqual(sizeLimitsRules({ variablesPerFunction: 5 }), {
      'function-size/max-variables': ['error', { max: 5 }],
    });
  });
});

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

describe('lineWidthRules', () => {
  it('sets the width and the rules against a text cut into pieces', () => {
    const rules = lineWidthRules(120);
    assert.deepEqual(rules['line-width/max-len'], ['error', { code: 120 }]);
    assert.deepEqual(Object.keys(rules).toSorted(), [
      'line-width/max-len',
      'line-width/no-restricted-syntax',
      'no-multi-str',
      'no-useless-concat',
      'prefer-template',
    ]);
  });

  it('is part of the size limits only when a width is set', () => {
    assert.deepEqual(sizeLimitsRules({ lineWidth: 100 })['line-width/max-len'], [
      'error',
      { code: 100 },
    ]);
    assert.equal('line-width/max-len' in sizeLimitsRules({ depth: 3 }), false);
  });
});
