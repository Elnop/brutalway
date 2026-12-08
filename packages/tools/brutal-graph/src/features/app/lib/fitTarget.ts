import { FIT_PAD } from '#src/features/app/configs/AppConfig.ts';
import type { Focus, Rect, Scene } from '#src/features/app/AppTypes.ts';

function boundsOf(rects: Rect[]): Rect {
  const left = Math.min(...rects.map((rect) => rect.x));
  const top = Math.min(...rects.map((rect) => rect.y));
  const right = Math.max(...rects.map((rect) => rect.x + rect.w));
  const bottom = Math.max(...rects.map((rect) => rect.y + rect.h));
  return { x: left, y: top, w: right - left, h: bottom - top };
}

export function fitTarget(scene: Scene, focus: Focus | null, hideInactive: boolean): Rect {
  const whole = { x: 0, y: 0, w: scene.width, h: scene.height };
  if (focus === null || hideInactive) {
    return whole;
  }
  const rects = [...focus.lit].flatMap((key) => {
    const item = scene.byKey.get(key);
    return item === undefined ? [] : [item.rect];
  });
  if (rects.length === 0) {
    return whole;
  }
  const bounds = boundsOf(rects);
  return {
    x: bounds.x - FIT_PAD,
    y: bounds.y - FIT_PAD,
    w: bounds.w + 2 * FIT_PAD,
    h: bounds.h + 2 * FIT_PAD,
  };
}
