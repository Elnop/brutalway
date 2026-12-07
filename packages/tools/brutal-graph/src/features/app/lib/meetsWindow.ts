import type { Rect } from '#src/features/app/AppTypes.ts';

export function meetsWindow(rect: Rect, window: Rect): boolean {
  return (
    rect.x <= window.x + window.w &&
    rect.x + rect.w >= window.x &&
    rect.y <= window.y + window.h &&
    rect.y + rect.h >= window.y
  );
}
