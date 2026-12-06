import type { EdgeEnds, Point, Rect } from '#src/features/app/AppTypes.ts';

function centreOf(rect: Rect): Point {
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
}

function exitShare(rect: Rect, delta: Point): number {
  const alongX = delta.x === 0 ? Infinity : rect.w / 2 / Math.abs(delta.x);
  const alongY = delta.y === 0 ? Infinity : rect.h / 2 / Math.abs(delta.y);
  return Math.min(alongX, alongY);
}

export function clipEdge(source: Rect, target: Rect): EdgeEnds | null {
  const start = centreOf(source);
  const end = centreOf(target);
  const delta = { x: end.x - start.x, y: end.y - start.y };
  const leaving = exitShare(source, delta);
  const arriving = exitShare(target, delta);
  if (leaving + arriving >= 1) {
    return null;
  }
  return {
    from: { x: start.x + delta.x * leaving, y: start.y + delta.y * leaving },
    to: { x: end.x - delta.x * arriving, y: end.y - delta.y * arriving },
  };
}
