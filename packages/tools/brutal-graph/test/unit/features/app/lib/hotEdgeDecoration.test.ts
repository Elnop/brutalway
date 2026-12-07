import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotEdgeDecoration } from '#src/features/app/lib/hotEdgeDecoration.ts';
import { hotContextOf } from '#test/support/lib/hotContextOf.ts';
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
});
