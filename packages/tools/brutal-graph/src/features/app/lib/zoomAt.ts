import { ZOOM_RANGE } from '#src/features/app/configs/AppConfig.ts';
import type { Point, View } from '#src/features/app/AppTypes.ts';

export function zoomAt(view: View, point: Point, next: number): View {
  const [minimum, maximum] = ZOOM_RANGE;
  const zoom = Math.min(maximum, Math.max(minimum, next));
  return {
    zoom,
    panX: point.x - ((point.x - view.panX) * zoom) / view.zoom,
    panY: point.y - ((point.y - view.panY) * zoom) / view.zoom,
  };
}
