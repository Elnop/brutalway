import type { Rect, SceneModel } from '#src/features/app/AppTypes.ts';

export function exportBounds(model: SceneModel): Rect {
  const rects = [...model.boxes, ...model.nodes].map((item) => item.rect);
  if (rects.length === 0) {
    return { x: 0, y: 0, w: model.width, h: model.height };
  }
  const left = Math.min(...rects.map((rect) => rect.x));
  const top = Math.min(...rects.map((rect) => rect.y));
  const right = Math.max(...rects.map((rect) => rect.x + rect.w));
  const bottom = Math.max(...rects.map((rect) => rect.y + rect.h));
  return { x: left, y: top, w: right - left, h: bottom - top };
}
