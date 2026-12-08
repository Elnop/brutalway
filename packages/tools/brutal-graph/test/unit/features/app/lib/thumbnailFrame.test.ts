import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { RING_NODE_RADIUS } from '#src/features/app/configs/AppConfig.ts';
import type { RingDrawing } from '#src/features/app/AppTypes.ts';
import { thumbnailFrame } from '#src/features/app/lib/thumbnailFrame.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { ringDrawingOf } from '#test/support/lib/ringDrawingOf.ts';

function drawingOf(count: number): RingDrawing {
  const paths = Array.from({ length: count }, (_, index) => `f${index}.ts`);
  const edges = paths.map((path, index): [string, string] => [
    path,
    paths[(index + 1) % count] ?? path,
  ]);
  return ringDrawingOf(cyclicGraph(paths, edges));
}

describe('thumbnailFrame', () => {
  it('frames every node of the ring with room for its disc', () => {
    const drawing = drawingOf(5);
    const frame = thumbnailFrame(drawing);
    const [x = 0, y = 0, width = 0, height = 0] = frame.viewBox.split(' ').map(Number);
    for (const node of drawing.nodes) {
      assert.ok(node.x - frame.radius >= x && node.x + frame.radius <= x + width);
      assert.ok(node.y - frame.radius >= y && node.y + frame.radius <= y + height);
    }
  });

  it('keeps the nodes readable on a small ring', () => {
    assert.ok(thumbnailFrame(drawingOf(2)).radius >= RING_NODE_RADIUS);
  });

  it('grows the nodes with the ring so a large cycle stays visible once scaled down', () => {
    assert.ok(thumbnailFrame(drawingOf(40)).radius > 2 * RING_NODE_RADIUS);
  });
});
