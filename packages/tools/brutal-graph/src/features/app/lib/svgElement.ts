import type { ElementPaint, SvgDefs } from '#src/features/app/AppTypes.ts';
import { svgAttributes } from '#src/features/app/lib/svgAttributes.ts';
import { svgBox } from '#src/features/app/lib/svgBox.ts';
import { svgText } from '#src/features/app/lib/svgText.ts';

type ElementPlace = { x: number; y: number };

const FOLDER_ICON = 'M1 2h4l1.5 1.5H13V11H1z';

function iconMarkup(paint: ElementPaint): string {
  const { icon } = paint;
  if (icon === null) {
    return '';
  }
  const attributes = svgAttributes({
    transform: `translate(${icon.dx} ${icon.dy})`,
    d: FOLDER_ICON,
    fill: 'none',
    stroke: icon.color,
    'stroke-width': 1.6,
  });
  return `<path${attributes}/>`;
}

function contentMarkup(paint: ElementPaint, defs: SvgDefs): string {
  const own = { x: 0, y: 0, w: paint.w, h: paint.h };
  const parts = paint.parts.map((part) =>
    svgBox({ x: part.dx, y: part.dy, w: part.w, h: part.h }, part, defs),
  );
  const texts = paint.texts.map((text) =>
    svgText({ text: text.text, x: text.dx, y: text.dy }, text),
  );
  return [svgBox(own, paint.box, defs), ...parts, iconMarkup(paint), ...texts].join('');
}

export function svgElement(paint: ElementPaint, place: ElementPlace, defs: SvgDefs): string {
  const attributes = svgAttributes({
    transform: `translate(${place.x} ${place.y})`,
    opacity: paint.box.opacity === 1 ? null : paint.box.opacity,
  });
  return `<g${attributes}>${contentMarkup(paint, defs)}</g>`;
}
