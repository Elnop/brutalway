import type { SvgAttributes, TextStyle } from '#src/features/app/AppTypes.ts';
import { svgAttributes } from '#src/features/app/lib/svgAttributes.ts';
import { xmlEscape } from '#src/features/app/lib/xmlEscape.ts';

type TextPlace = { text: string; x: number; y: number };

export function svgText(place: TextPlace, style: TextStyle, extra: SvgAttributes = {}): string {
  const attributes = svgAttributes({
    x: place.x,
    y: place.y,
    fill: style.fill,
    'font-family': style.family,
    'font-size': style.size,
    'font-weight': style.weight,
    'dominant-baseline': 'central',
    opacity: style.opacity === 1 ? null : style.opacity,
    ...extra,
  });
  return `<text${attributes}>${xmlEscape(place.text)}</text>`;
}
