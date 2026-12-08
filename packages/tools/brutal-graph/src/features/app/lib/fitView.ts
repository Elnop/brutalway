import { FIT_MIN_HEIGHT, FIT_ZOOM } from '#src/features/app/configs/AppConfig.ts';
import type { Insets, Rect, View } from '#src/features/app/AppTypes.ts';

export function fitView(
  target: Rect,
  viewport: { w: number; h: number },
  insets: Insets,
  zoomRange: [number, number],
): View {
  const width = viewport.w - insets.left - insets.right;
  const height = Math.max(FIT_MIN_HEIGHT, viewport.h - insets.top - insets.bottom);
  const [minimum, maximum] = zoomRange;
  const zoom = Math.min(
    maximum,
    Math.max(minimum, Math.min(FIT_ZOOM, width / target.w, height / target.h)),
  );
  return {
    zoom,
    panX: insets.left + (width - target.w * zoom) / 2 - target.x * zoom,
    panY: insets.top + (height - target.h * zoom) / 2 - target.y * zoom,
  };
}
