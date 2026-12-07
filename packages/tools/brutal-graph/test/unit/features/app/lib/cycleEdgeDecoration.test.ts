import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cycleEdgeDecoration } from '#src/features/app/lib/cycleEdgeDecoration.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';

const GRAPH = cyclicGraph(
  ['a.ts', 'b.ts', 'c.ts'],
  [
    ['a.ts', 'b.ts'],
    ['b.ts', 'a.ts'],
    ['c.ts', 'a.ts'],
  ],
);

describe('cycleEdgeDecoration', () => {
  it('marks a visible edge that carries a cycle edge', () => {
    const context = layerContextOf(GRAPH);
    assert.deepEqual(cycleEdgeDecoration(context, { a: 'f:0', b: 'f:1', n: 1, graphEdges: [0] }), {
      className: 'bg-edge-cycle',
    });
    assert.deepEqual(
      cycleEdgeDecoration(context, { a: 'f:2', b: 'd:x', n: 2, graphEdges: [2, 1] }),
      { className: 'bg-edge-cycle' },
    );
  });

  it('leaves the other edges plain', () => {
    const context = layerContextOf(GRAPH);
    assert.equal(cycleEdgeDecoration(context, { a: 'f:2', b: 'f:0', n: 1, graphEdges: [2] }), null);
  });
});
