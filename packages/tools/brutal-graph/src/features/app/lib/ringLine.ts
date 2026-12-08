import type { RingEdge, RingLine, RingNode } from '#src/features/app/AppTypes.ts';
import { ringArrow } from '#src/features/app/lib/ringArrow.ts';
import { ringLoop } from '#src/features/app/lib/ringLoop.ts';
import { ringSegment } from '#src/features/app/lib/ringSegment.ts';

type Ends = { from: RingNode; to: RingNode; centre: number };

function labelAt(edge: RingEdge, points: [number, number][]): RingLine['label'] {
  const first = points[0];
  const last = points.at(-1);
  if (edge.label === null || first === undefined || last === undefined) {
    return null;
  }
  return { x: (first[0] + last[0]) / 2, y: (first[1] + last[1]) / 2 };
}

function lineOf(edge: RingEdge, points: [number, number][], chord: boolean): RingLine {
  const last = points.at(-1) ?? [0, 0];
  const before = points.at(-2) ?? last;
  const { label: _text, ...rest } = edge;
  return { ...rest, points, arrow: ringArrow(last, before), chord, label: labelAt(edge, points) };
}

export function ringLine(edge: RingEdge, ends: Ends, mirrored: boolean, chord: boolean): RingLine {
  if (edge.from === edge.to) {
    return lineOf(edge, ringLoop(ends.from, ends.centre), false);
  }
  return lineOf(edge, ringSegment(ends.from, ends.to, mirrored), chord);
}
