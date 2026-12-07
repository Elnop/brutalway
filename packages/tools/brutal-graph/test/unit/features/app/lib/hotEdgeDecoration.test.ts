import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotEdgeDecoration } from '#src/features/app/lib/hotEdgeDecoration.ts';
import { hotContextOf } from '#test/support/lib/hotContextOf.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { visibleEdgesOf } from '#test/support/lib/visibleEdgesOf.ts';

describe('hotEdgeDecoration', () => {
  it('writes the crossing count on the edges between folders, strongest first', () => {
    const context = hotContextOf({ collapsed: new Set(['app', 'lib', 'ui']) });
    const edges = visibleEdgesOf(context);
    const decorations = Object.fromEntries(
      edges.map((edge) => [`${edge.a}>${edge.b}`, hotEdgeDecoration(context, edge)]),
    );
    assert.deepEqual(decorations['d:app>d:lib'], {
      className: 'bg-edge-hot',
      intensity: 1,
      text: '3',
    });
    const weaker = decorations['d:ui>d:lib'];
    assert.equal(weaker?.text, '2');
    assert.ok((weaker?.intensity ?? 1) < 1);
  });

  it('leaves the edges that touch a file or a package plain', () => {
    const context = hotContextOf({ collapsed: new Set(['lib']), ext: ['package'] });
    const edges = visibleEdgesOf(context);
    assert.ok(edges.length > 0);
    for (const edge of edges) {
      assert.equal(hotEdgeDecoration(context, edge), null);
    }
  });

  it('merges reciprocal couplings into one label on the first edge by key', () => {
    const graph = syntheticGraph(
      ['a/x.ts', 'b/y.ts', 'b/z.ts'],
      [
        ['a/x.ts', 'b/y.ts'],
        ['a/x.ts', 'b/z.ts'],
        ['b/y.ts', 'a/x.ts'],
      ],
    );
    const context = layerContextOf(graph, { collapsed: new Set(['a', 'b']) });
    const decorations = Object.fromEntries(
      visibleEdgesOf(context).map((edge) => [
        `${edge.a}>${edge.b}`,
        hotEdgeDecoration(context, edge),
      ]),
    );
    assert.deepEqual(decorations['d:a>d:b'], {
      className: 'bg-edge-hot',
      intensity: 1,
      text: '2 ⇄ 1',
    });
    assert.deepEqual(decorations['d:b>d:a'], { className: 'bg-edge-hot', intensity: 1 });
  });
});
