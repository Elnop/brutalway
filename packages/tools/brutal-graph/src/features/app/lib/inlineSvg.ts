import type { PaintDom, SvgAttributes } from '#src/features/app/AppTypes.ts';
import { inkColor } from '#src/features/app/lib/paintColor.ts';
import { svgAttributes } from '#src/features/app/lib/svgAttributes.ts';
import { xmlEscape } from '#src/features/app/lib/xmlEscape.ts';

const GEOMETRY = [
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'width',
  'height',
  'd',
  'points',
  'transform',
  'text-anchor',
  'dominant-baseline',
];

const PAINT = [
  'fill',
  'stroke',
  'stroke-width',
  'stroke-dasharray',
  'opacity',
  'font-size',
  'font-weight',
  'font-family',
];

const COLOURS = new Set(['fill', 'stroke']);
const NONE = 'none';

type Entry = [string, string | null];

function dashArray(value: string): string | null {
  return value === NONE ? null : value.replaceAll(/px|,/gu, ' ').replaceAll(/\s+/gu, ' ').trim();
}

function paintValue<E>(dom: PaintDom<E>, element: E, name: string): string | null {
  const value = dom.style(element, name).trim();
  if (value === '') {
    return null;
  }
  if (name === 'stroke-dasharray') {
    return dashArray(value);
  }
  return COLOURS.has(name) && value !== NONE ? inkColor(dom, value) : value;
}

function attributesOf<E>(dom: PaintDom<E>, element: E): SvgAttributes {
  const geometry = GEOMETRY.map((name): Entry => [name, dom.attribute(element, name)]);
  const paint = PAINT.map((name): Entry => [name, paintValue(dom, element, name)]);
  return Object.fromEntries([...geometry, ...paint]);
}

function elementMarkup<E>(dom: PaintDom<E>, element: E): string {
  const tag = dom.tag(element);
  const inner =
    tag === 'text'
      ? xmlEscape(dom.text(element))
      : dom
          .children(element)
          .map((child) => elementMarkup(dom, child))
          .join('');
  return `<${tag}${svgAttributes(attributesOf(dom, element))}>${inner}</${tag}>`;
}

export function inlineSvg<E>(dom: PaintDom<E>, svg: E): string {
  const roots = dom.tag(svg) === 'svg' ? dom.children(svg) : [svg];
  return roots.map((element) => elementMarkup(dom, element)).join('');
}
