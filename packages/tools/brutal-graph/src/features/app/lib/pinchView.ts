import type { Pinch, Point, View } from '#src/features/app/AppTypes.ts';
import { zoomAt } from '#src/features/app/lib/zoomAt.ts';

export function pinchDistance(first: Point, second: Point): number {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

export function pinchMidpoint(first: Point, second: Point): Point {
  return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
}

export function pinchedView(start: Pinch, now: Pick<Pinch, 'distance' | 'midpoint'>): View {
  if (start.distance === 0) {
    return start.view;
  }
  const zoomed = zoomAt(
    start.view,
    start.midpoint,
    (start.view.zoom * now.distance) / start.distance,
  );
  return {
    zoom: zoomed.zoom,
    panX: zoomed.panX + now.midpoint.x - start.midpoint.x,
    panY: zoomed.panY + now.midpoint.y - start.midpoint.y,
  };
}
