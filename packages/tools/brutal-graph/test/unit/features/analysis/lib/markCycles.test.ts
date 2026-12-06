import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { markCycles } from '#src/features/analysis/lib/markCycles.ts';

describe('markCycles', () => {
  it('marks every edge of a triangle', () => {
    const edges = [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
      { from: 2, to: 0 },
    ];
    assert.deepEqual(markCycles(3, edges), [true, true, true]);
  });

  it('marks a self-loop', () => {
    assert.deepEqual(markCycles(2, [{ from: 1, to: 1 }]), [true]);
  });

  it('marks nothing in a DAG', () => {
    const edges = [
      { from: 0, to: 1 },
      { from: 0, to: 2 },
      { from: 1, to: 2 },
    ];
    assert.deepEqual(markCycles(3, edges), [false, false, false]);
  });

  it('leaves an edge leaving a cycle unmarked', () => {
    const edges = [
      { from: 0, to: 1 },
      { from: 1, to: 0 },
      { from: 1, to: 2 },
    ];
    assert.deepEqual(markCycles(3, edges), [true, true, false]);
  });

  it('handles a long chain without overflowing the stack', () => {
    const size = 50000;
    const edges = Array.from({ length: size - 1 }, (_, index) => ({ from: index, to: index + 1 }));
    assert.equal(markCycles(size, edges).includes(true), false);
  });
});
