import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { lineWidthRules } from '#src/features/size-limits/lib/lineWidthRules.ts';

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
});
