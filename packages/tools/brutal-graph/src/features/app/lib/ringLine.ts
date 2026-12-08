import { RING_LABEL_OFFSET } from '#src/features/app/configs/AppConfig.ts';
import type { RingEdge, RingLine, RingNode } from '#src/features/app/AppTypes.ts';
import { ringArrow } from '#src/features/app/lib/ringArrow.ts';
import { ringLoop } from '#src/features/app/lib/ringLoop.ts';
import { ringSegment } from '#src/features/app/lib/ringSegment.ts';

type Ends = { from: RingNode; to: RingNode; centre: number };

function labelAt(edge: RingEdge, points: [number, number][], mirrored: boolean): RingLine['label'] {
  const first = points[0];
  const last = points.at(-1);
  if (edge.label === null || first === undefined || last === undefined) {
    return null;
  }
  const length = Math.hypot(last[0] - first[0], last[1] - first[1]) || 1;
  const side = mirrored ? RING_LABEL_OFFSET / length : 0;
  return {
    x: (first[0] + last[0]) / 2 - (last[1] - first[1]) * side,
    y: (first[1] + last[1]) / 2 + (last[0] - first[0]) * side,
  };
}

type LineShape = { points: [number, number][]; chord: boolean; mirrored: boolean };

function lineOf(edge: RingEdge, shape: LineShape): RingLine {
  const last = shape.points.at(-1) ?? [0, 0];
  const before = shape.points.at(-2) ?? last;
  const { label: _text, ...rest } = edge;
  return {
    ...rest,
    points: shape.points,
    arrow: ringArrow(last, before),
    chord: shape.chord,
    label: labelAt(edge, shape.points, shape.mirrored),
  };
}

export function ringLine(edge: RingEdge, ends: Ends, mirrored: boolean, chord: boolean): RingLine {
  if (edge.from === edge.to) {
    return lineOf(edge, {
      points: ringLoop(ends.from, ends.centre),
      chord: false,
      mirrored: false,
    });
  }
  return lineOf(edge, { points: ringSegment(ends.from, ends.to, mirrored), chord, mirrored });
}
