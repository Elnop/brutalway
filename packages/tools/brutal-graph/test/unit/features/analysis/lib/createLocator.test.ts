import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createLocator } from '#src/features/analysis/lib/createLocator.ts';

describe('createLocator', () => {
  it('gives 1-based lines and columns', () => {
    const locate = createLocator('ab\ncde\n\nf');
    assert.deepEqual(locate(0), { line: 1, column: 1 });
    assert.deepEqual(locate(1), { line: 1, column: 2 });
    assert.deepEqual(locate(3), { line: 2, column: 1 });
    assert.deepEqual(locate(5), { line: 2, column: 3 });
    assert.deepEqual(locate(7), { line: 3, column: 1 });
    assert.deepEqual(locate(8), { line: 4, column: 1 });
  });
});
