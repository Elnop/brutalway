import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotNeighbourhood } from '#src/features/app/lib/hotNeighbourhood.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';

describe('hotNeighbourhood', () => {
  it('lists the centre, then its importers and its imports by path', () => {
    assert.deepEqual(hotNeighbourhood(hotGraph(), 2, true), [2, 0, 4, 1]);
  });

  it('leaves the test files out while they are hidden', () => {
    assert.deepEqual(hotNeighbourhood(hotGraph(), 1, true), [1, 0, 2, 4]);
    assert.deepEqual(hotNeighbourhood(hotGraph(), 1, false), [1, 0, 2, 3, 4]);
  });

  it('is empty without a centre', () => {
    assert.deepEqual(hotNeighbourhood(hotGraph(), null, true), []);
  });
});
