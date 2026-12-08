import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { RING_CHAR_WIDTH } from '#src/features/app/configs/AppConfig.ts';
import { ringBounds } from '#src/features/app/lib/ringBounds.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { ringDrawingOf } from '#test/support/lib/ringDrawingOf.ts';

const LONG = 'ui/aVeryLongComponentFileName.ts';

function longGraph(): ReturnType<typeof cyclicGraph> {
  return cyclicGraph(
    [LONG, 'ui/b.ts', 'ui/c.ts'],
    [
      [LONG, 'ui/b.ts'],
      ['ui/b.ts', 'ui/c.ts'],
      ['ui/c.ts', LONG],
    ],
  );
}

describe('ringBounds', () => {
  it('holds every node and line point', () => {
    const graph = longGraph();
    const drawing = ringDrawingOf(graph);
    const bounds = ringBounds(graph, drawing, false);
    const points = [
      ...drawing.nodes.map((node) => [node.x, node.y]),
      ...drawing.lines.flatMap((line) => line.points),
    ];
    for (const [x = 0, y = 0] of points) {
      assert.ok(x >= bounds.x && x <= bounds.x + bounds.w);
      assert.ok(y >= bounds.y && y <= bounds.y + bounds.h);
    }
  });

  it('makes room for the longest label around its node', () => {
    const graph = longGraph();
    const drawing = ringDrawingOf(graph);
    const bounds = ringBounds(graph, drawing, false);
    const top = drawing.nodes.reduce((best, node) => (node.y < best.y ? node : best));
    const half = ('aVeryLongComponentFileName.ts'.length * RING_CHAR_WIDTH) / 2;
    assert.ok(bounds.x <= top.x - half + 1);
    assert.ok(bounds.x + bounds.w >= top.x + half - 1);
  });

  it('has a finite positive size', () => {
    const graph = longGraph();
    const bounds = ringBounds(graph, ringDrawingOf(graph), true);
    assert.ok(Number.isFinite(bounds.w) && bounds.w > 0);
    assert.ok(Number.isFinite(bounds.h) && bounds.h > 0);
  });
});
