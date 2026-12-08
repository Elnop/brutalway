import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { shortLabels } from '#src/features/app/lib/shortLabels.ts';

describe('shortLabels', () => {
  it('keeps the file name when it is unique', () => {
    assert.deepEqual(shortLabels(['a/x.ts', 'b/y.ts']), ['x.ts', 'y.ts']);
  });

  it('adds segments until identical names differ', () => {
    assert.deepEqual(shortLabels(['a/x/index.ts', 'b/x/index.ts', 'c/y.ts']), [
      'a/x/index.ts',
      'b/x/index.ts',
      'y.ts',
    ]);
  });

  it('adds only the segments a clash needs', () => {
    assert.deepEqual(shortLabels(['a/index.ts', 'b/index.ts']), ['a/index.ts', 'b/index.ts']);
  });

  it('handles no path', () => {
    assert.deepEqual(shortLabels([]), []);
  });
});
