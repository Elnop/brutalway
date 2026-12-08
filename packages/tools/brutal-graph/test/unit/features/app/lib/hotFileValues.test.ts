import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotFileValues } from '#src/features/app/lib/hotFileValues.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';

describe('hotFileValues', () => {
  it('computes once per graph, tests visibility and measure', () => {
    const graph = hotGraph();
    const first = hotFileValues(graph, false, 'in');
    assert.equal(hotFileValues(graph, false, 'in'), first);
    assert.notEqual(hotFileValues(graph, true, 'in'), first);
    assert.notEqual(hotFileValues(graph, false, 'out'), first);
    assert.notEqual(hotFileValues(hotGraph(), false, 'in'), first);
  });

  it('counts the distinct files on each side', () => {
    const graph = hotGraph();
    assert.deepEqual(hotFileValues(graph, false, 'in'), [0, 4, 2, 0, 0]);
    assert.deepEqual(hotFileValues(graph, true, 'out'), [2, 0, 1, 0, 2]);
  });

  it('ignores a file importing itself', () => {
    const graph = hotGraph();
    const withSelf = {
      ...graph,
      edges: [...graph.edges, { from: 1, to: 1, kind: 'static' as const, cycle: true }],
    };
    assert.deepEqual(hotFileValues(withSelf, false, 'in'), [0, 4, 2, 0, 0]);
    assert.deepEqual(hotFileValues(withSelf, false, 'both'), hotFileValues(graph, false, 'both'));
  });
});
