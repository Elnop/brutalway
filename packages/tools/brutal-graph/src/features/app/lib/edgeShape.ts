import { DETOUR, HEAD_CUT } from '#src/features/app/AppConfig.ts';
import type { Point, Rect } from '#src/features/app/AppTypes.ts';

type Shape = { line: Point[]; tip: Point; angle: number };

function routeOf(from: Rect, to: Rect): Point[] {
  const fromY = from.y + from.h / 2;
  const toY = to.y + to.h / 2;
  if (to.x >= from.x + from.w - 1) {
    return [
      { x: from.x + from.w, y: fromY },
      { x: to.x - 1, y: toY },
    ];
  }
  if (to.x + to.w <= from.x + 1) {
    return [
      { x: from.x, y: fromY },
      { x: to.x + to.w + 1, y: toY },
    ];
  }
  const side = Math.max(from.x + from.w, to.x + to.w) + DETOUR;
  return [
    { x: from.x + from.w, y: fromY },
    { x: side, y: fromY },
    { x: side, y: toY },
    { x: to.x + to.w + 1, y: toY },
  ];
}

export function edgeShape(from: Rect, to: Rect): Shape {
  const route = routeOf(from, to);
  const tip = route.at(-1) ?? { x: 0, y: 0 };
  const before = route.at(-2) ?? tip;
  const distance = Math.hypot(tip.x - before.x, tip.y - before.y) || 1;
  const scale = Math.min(HEAD_CUT, distance) / distance;
  return {
    line: [
      ...route.slice(0, -1),
      { x: tip.x - (tip.x - before.x) * scale, y: tip.y - (tip.y - before.y) * scale },
    ],
    tip,
    angle: (Math.atan2(tip.y - before.y, tip.x - before.x) * 180) / Math.PI,
  };
}
