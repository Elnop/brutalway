import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cycleEdges } from '#src/features/app/lib/cycleEdges.ts';
import { selfLoop, twoFile } from '#test/support/lib/focusGraph.ts';
import { withKinds } from '#test/support/lib/withKinds.ts';

function firstEdge(kinds: Array<'static' | 'type' | 'dynamic'>) {
  const edges = cycleEdges(withKinds(twoFile(), kinds), [0, 1]);
  return edges.find((edge) => edge.from === 0);
}

describe('cycleEdges', () => {
  it('draws a solid edge when a static import sits next to a type import', () => {
    const edge = firstEdge(['type', 'static']);
    assert.equal(edge?.style, 'solid');
    assert.equal(edge?.label, null);
  });

  it('draws a dashed labelled edge for type imports only', () => {
    const edge = firstEdge(['type']);
    assert.equal(edge?.style, 'dashed');
    assert.equal(edge?.label, 'type');
  });

  it('draws a dotted edge for dynamic imports only', () => {
    const edge = firstEdge(['dynamic']);
    assert.equal(edge?.style, 'dotted');
    assert.equal(edge?.label, null);
  });

  it('gives a two-file cycle exactly two edges', () => {
    assert.equal(cycleEdges(twoFile(), [0, 1]).length, 2);
  });

  it('keeps a self edge', () => {
    const edges = cycleEdges(selfLoop(), [0]);
    assert.deepEqual(edges, [{ from: 0, to: 0, style: 'solid', label: null }]);
  });
});
