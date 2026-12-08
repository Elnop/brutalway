import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotIndexOf } from '#src/features/app/lib/hotIndexOf.ts';

const ROWS = [
  { file: 4, value: 3 },
  { file: 7, value: 2 },
];

describe('hotIndexOf', () => {
  it('finds the row of a ranked file', () => {
    assert.equal(hotIndexOf(ROWS, 7), 1);
  });

  it('falls back to the first row for no file or a file that is not ranked', () => {
    assert.equal(hotIndexOf(ROWS, null), 0);
    assert.equal(hotIndexOf(ROWS, 9), 0);
    assert.equal(hotIndexOf([], 9), 0);
  });
});
