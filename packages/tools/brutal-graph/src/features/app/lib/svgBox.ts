import type { BoxPaint, Rect, SvgAttributes, SvgDefs } from '#src/features/app/AppTypes.ts';
import { svgRect } from '#src/features/app/lib/svgRect.ts';
import { gradientId } from '#src/features/app/lib/svgDefs.ts';

function fillOf(paint: BoxPaint, defs: SvgDefs): string {
  if (paint.gradient !== null) {
    return `url(#${gradientId(defs, paint.gradient)})`;
  }
  return paint.fill ?? 'none';
}

function strokeAttributes(paint: BoxPaint): SvgAttributes {
  if (paint.stroke === null || paint.strokeWidth === 0) {
    return {};
  }
  return {
    stroke: paint.stroke,
    'stroke-width': paint.strokeWidth,
    'stroke-dasharray': paint.dash,
  };
}

function insetOf(rect: Rect, paint: BoxPaint): Rect {
  const inset = paint.stroke === null ? 0 : paint.strokeWidth / 2;
  return { x: rect.x + inset, y: rect.y + inset, w: rect.w - 2 * inset, h: rect.h - 2 * inset };
}

function shadowMarkup(rect: Rect, paint: BoxPaint): string {
  const { shadow } = paint;
  if (shadow === null) {
    return '';
  }
  return svgRect({ ...rect, x: rect.x + shadow.dx, y: rect.y + shadow.dy }, { fill: shadow.color });
}

export function svgBox(rect: Rect, paint: BoxPaint, defs: SvgDefs): string {
  const attributes = { fill: fillOf(paint, defs), ...strokeAttributes(paint) };
  return `${shadowMarkup(rect, paint)}${svgRect(insetOf(rect, paint), attributes)}`;
}
