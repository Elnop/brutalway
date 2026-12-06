import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { reach } from '#src/features/app/lib/reach.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';

const CHAIN = syntheticGraph(
  ['a.ts', 'b.ts', 'c.ts', 'd.ts'],
  [
    ['a.ts', 'b.ts'],
    ['b.ts', 'c.ts'],
    ['c.ts', 'd.ts'],
  ],
);

describe('reach', () => {
  it('reach depth 1 lights only direct neighbours', () => {
    const { structure, edges } = viewOf(CHAIN);
    const focus = reach(edges, 'f:1', structure, 1);
    assert.deepEqual(focus.lit, new Set(['f:1', 'f:0', 'f:2']));
    assert.deepEqual(focus.direct, new Set(['f:0|f:1', 'f:1|f:2']));
    assert.deepEqual(focus.chain, new Set());
  });

  it('reach all reports forward and backward depths', () => {
    const { structure, edges } = viewOf(CHAIN);
    const focus = reach(edges, 'f:0', structure, 'all');
    assert.equal(focus.forward, 3);
    assert.equal(focus.backward, 0);
    assert.deepEqual(focus.lit, new Set(['f:0', 'f:1', 'f:2', 'f:3']));
    assert.deepEqual(focus.direct, new Set(['f:0|f:1']));
    assert.deepEqual(focus.chain, new Set(['f:1|f:2', 'f:2|f:3']));
  });

  it('reports uncapped depths whatever the depth', () => {
    const { structure, edges } = viewOf(CHAIN);
    const focus = reach(edges, 'f:1', structure, 1);
    assert.equal(focus.forward, 2);
    assert.equal(focus.backward, 1);
  });

  it('counts every item reached forward and backward whatever the depth', () => {
    const { structure, edges } = viewOf(CHAIN);
    const focus = reach(edges, 'f:1', structure, 1);
    assert.equal(focus.forwardCount, 2);
    assert.equal(focus.backwardCount, 1);
  });

  it('reach on an open box uses its descendants', () => {
    const graph = syntheticGraph(
      ['x.ts', 'box/a.ts', 'box/b.ts', 'y.ts', 'z.ts'],
      [
        ['x.ts', 'box/a.ts'],
        ['box/a.ts', 'box/b.ts'],
        ['box/b.ts', 'y.ts'],
        ['y.ts', 'z.ts'],
      ],
    );
    const { structure, edges } = viewOf(graph);
    const focus = reach(edges, 'd:box', structure, 1);
    assert.deepEqual(focus.lit, new Set(['d:box', 'f:1', 'f:2', 'f:0', 'f:3']));
    assert.deepEqual(focus.direct, new Set(['f:0|f:1', 'f:2|f:3']));
    assert.deepEqual(focus.chain, new Set(['f:1|f:2']));
    assert.equal(focus.forward, 2);
    assert.equal(focus.backward, 1);
  });
});
