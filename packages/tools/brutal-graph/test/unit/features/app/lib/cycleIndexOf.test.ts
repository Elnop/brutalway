import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cycleIndexOf } from '#src/features/app/lib/cycleIndexOf.ts';

const CYCLES = [
  [0, 1, 2],
  [3, 4],
];

describe('cycleIndexOf', () => {
  it('is the first cycle without an anchor', () => {
    assert.equal(cycleIndexOf(CYCLES, null), 0);
  });

  it('finds the cycle holding the anchor', () => {
    assert.equal(cycleIndexOf(CYCLES, 4), 1);
  });

  it('falls back to the first cycle for a stale anchor', () => {
    assert.equal(cycleIndexOf(CYCLES, 9), 0);
  });
});
