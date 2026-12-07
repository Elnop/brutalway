import type { EdgeStroke, Rect } from '#src/features/app/AppTypes.ts';

export function edgeSpan(stroke: EdgeStroke): Rect {
  const x = Math.min(stroke.from.x, stroke.to.x);
  const y = Math.min(stroke.from.y, stroke.to.y);
  return {
    x,
    y,
    w: Math.abs(stroke.from.x - stroke.to.x),
    h: Math.abs(stroke.from.y - stroke.to.y),
  };
}
