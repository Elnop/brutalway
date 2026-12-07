import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { headEdges } from '#src/features/app/lib/headEdges.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';

const HEAD = {
  ...cyclicGraph(
    ['a.ts', 'b.ts', 'c.ts'],
    [
      ['a.ts', 'b.ts'],
      ['b.ts', 'c.ts'],
    ],
  ),
  externalEdges: [{ from: 0, to: 0, kind: 'static', locations: [] }],
};

describe('headEdges', () => {
  it('drops the edges made only of ghost edges and keeps the others', () => {
    const edges = [
      { a: 'f:0', b: 'f:1', n: 1, graphEdges: [0] },
      { a: 'f:1', b: 'f:2', n: 2, graphEdges: [1, 5] },
      { a: 'f:2', b: 'f:3', n: 1, graphEdges: [5] },
    ];
    assert.deepEqual(
      headEdges(edges, HEAD).map((edge) => edge.b),
      ['f:1', 'f:2'],
    );
  });

  it('treats the edges to externals the same way', () => {
    const edges = [
      { a: 'f:0', b: 'x:head', n: 1, graphEdges: [], depEdges: [0] },
      { a: 'f:3', b: 'x:ghost', n: 1, graphEdges: [], depEdges: [1] },
    ];
    assert.deepEqual(
      headEdges(edges, HEAD).map((edge) => edge.b),
      ['x:head'],
    );
  });
});
