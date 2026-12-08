import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  RING_CHAR_WIDTH,
  RING_LABEL_HALF_HEIGHT,
  RING_MIN_TEXT,
} from '#src/features/app/configs/AppConfig.ts';
import type { RingDrawing } from '#src/features/app/AppTypes.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { ringGraph, selfLoop, twoFile } from '#test/support/lib/focusGraph.ts';
import { ringDrawingOf as drawingOf } from '#test/support/lib/ringDrawingOf.ts';

function coordinatesOf(drawing: RingDrawing): number[] {
  return [
    drawing.width,
    drawing.height,
    ...drawing.nodes.flatMap((node) => [node.x, node.y]),
    ...drawing.lines.flatMap((line) => [...line.points, ...line.arrow].flat()),
  ];
}

function smallestGap(drawing: RingDrawing): number {
  const gaps = drawing.nodes.flatMap((node, index) =>
    drawing.nodes.slice(index + 1).map((other) => Math.hypot(node.x - other.x, node.y - other.y)),
  );
  return Math.min(...gaps);
}

describe('ringLayout', () => {
  it('flags only the chord of a five-cycle with a chord', () => {
    const base = ringGraph(5);
    const graph = cyclicGraph(
      base.files.map((file) => file.path),
      [
        ...base.edges.map((edge): [string, string] => [
          base.files[edge.from]?.path ?? '',
          base.files[edge.to]?.path ?? '',
        ]),
        ['ring/f000.ts', 'ring/f002.ts'],
      ],
    );
    const chords = drawingOf(graph).lines.filter((line) => line.chord);
    assert.equal(chords.length, 1);
    assert.deepEqual([chords[0]?.from, chords[0]?.to], [0, 2]);
  });

  it('draws a triangle with an arrowhead on each line and no NaN', () => {
    const drawing = drawingOf(ringGraph(3));
    assert.equal(drawing.nodes.length, 3);
    assert.equal(drawing.lines.length, 3);
    assert.ok(drawing.lines.every((line) => line.arrow.length === 3));
    assert.ok(coordinatesOf(drawing).every((value) => !Number.isNaN(value)));
  });

  it('offsets the two lines of a two-file cycle by 6 px each', () => {
    const [first, second] = drawingOf(twoFile()).lines;
    const start = first?.points[0] ?? [0, 0];
    const end = second?.points.at(-1) ?? [0, 0];
    assert.ok(Math.abs(Math.hypot(start[0] - end[0], start[1] - end[1]) - 12) < 1e-9);
  });

  it('keeps forty members at readable distance with names only', () => {
    const small = drawingOf(ringGraph(5));
    const large = drawingOf(ringGraph(40));
    assert.ok(large.nodes.every((node) => !node.named));
    assert.ok(small.nodes.every((node) => node.named));
    assert.ok(Number.isFinite(large.width) && Number.isFinite(large.height));
    assert.ok(large.width > small.width && large.height > small.height);
    assert.ok(smallestGap(large) >= RING_MIN_TEXT * 8);
  });

  it('draws a self import as one centred node with a loop', () => {
    const drawing = drawingOf(selfLoop());
    assert.equal(drawing.nodes.length, 1);
    assert.equal(drawing.nodes[0]?.x, drawing.width / 2);
    assert.equal(drawing.nodes[0]?.y, drawing.height / 2);
    assert.ok(coordinatesOf(drawing).every((value) => Number.isFinite(value)));
    assert.equal(drawing.lines.length, 1);
    assert.ok((drawing.lines[0]?.points.length ?? 0) >= 3);
  });

  it('keeps the two labels of a mutual pair of type imports apart', () => {
    const base = twoFile();
    const graph = {
      ...base,
      edges: base.edges.map((edge) => ({ ...edge, kind: 'type' as const })),
    };
    const drawing = drawingOf(graph);
    const [first, second] = drawing.lines.map((line) => line.label);
    assert.ok(first !== null && first !== undefined && second !== null && second !== undefined);
    const apartX = Math.abs(first.x - second.x) >= 4 * RING_CHAR_WIDTH;
    const apartY = Math.abs(first.y - second.y) >= 2 * RING_LABEL_HALF_HEIGHT;
    assert.ok(apartX || apartY);
  });

  it('spaces the two nodes of a pair generously', () => {
    const [first, second] = drawingOf(twoFile()).nodes;
    assert.ok(
      Math.hypot((first?.x ?? 0) - (second?.x ?? 0), (first?.y ?? 0) - (second?.y ?? 0)) >= 150,
    );
  });
});
