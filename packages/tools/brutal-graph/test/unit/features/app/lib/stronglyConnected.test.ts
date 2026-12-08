import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { stronglyConnected } from '#src/features/app/lib/stronglyConnected.ts';

function edgesOf(pairs: Array<[number, number]>) {
  return pairs.map(([from, to]) => ({ from, to, kind: 'static' as const, cycle: false }));
}

describe('stronglyConnected', () => {
  it('keeps the loop and drops the acyclic edge', () => {
    const groups = stronglyConnected(
      5,
      edgesOf([
        [0, 1],
        [1, 2],
        [2, 0],
        [3, 4],
      ]),
    );
    assert.equal(groups.length, 1);
    assert.deepEqual(new Set(groups[0]), new Set([0, 1, 2]));
  });

  it('keeps a file importing itself', () => {
    assert.deepEqual(stronglyConnected(6, edgesOf([[5, 5]])), [[5]]);
  });

  it('handles a long chain without overflowing the stack', () => {
    const size = 20000;
    const chain = Array.from({ length: size - 1 }, (_, index): [number, number] => [
      index,
      index + 1,
    ]);
    assert.deepEqual(stronglyConnected(size, edgesOf(chain)), []);
  });
});
