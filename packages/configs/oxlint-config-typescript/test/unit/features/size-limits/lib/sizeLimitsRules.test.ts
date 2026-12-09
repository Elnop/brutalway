import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sizeLimitsRules } from '#src/features/size-limits/lib/sizeLimitsRules.ts';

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

  it('is part of the size limits only when a width is set', () => {
    const rule = sizeLimitsRules({ lineWidth: 100 })['line-width/max-len'];
    assert.ok(Array.isArray(rule));
    assert.equal(rule[0], 'error');
    assert.equal(Reflect.get(Object(rule[1]), 'code'), 100);
    assert.equal('line-width/max-len' in sizeLimitsRules({ depth: 3 }), false);
  });
});
