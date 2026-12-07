import type { Rect, SvgAttributes } from '#src/features/app/AppTypes.ts';
import { svgAttributes } from '#src/features/app/lib/svgAttributes.ts';

export function svgRect(rect: Rect, attributes: SvgAttributes): string {
  const { x, y, w, h } = rect;
  return `<rect${svgAttributes({ x, y, width: w, height: h, ...attributes })}/>`;
}
