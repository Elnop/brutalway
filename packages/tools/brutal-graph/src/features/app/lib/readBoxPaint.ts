import type { BoxPaint, PaintDom, ShadowPaint } from '#src/features/app/AppTypes.ts';
import { paintColor } from '#src/features/app/lib/paintColor.ts';
import { parseGradient } from '#src/features/app/lib/parseGradient.ts';
import { parseShadow } from '#src/features/app/lib/parseShadow.ts';

type StrokePaint = Pick<BoxPaint, 'stroke' | 'strokeWidth' | 'dash'>;

const DASH_PATTERNS: Record<string, number[]> = { dashed: [3, 2], dotted: [1, 2] };
const NO_STROKE: StrokePaint = { stroke: null, strokeWidth: 0, dash: null };

function dashOf(style: string, width: number): string | null {
  const pattern = DASH_PATTERNS[style];
  return pattern === undefined ? null : pattern.map((unit) => unit * width).join(' ');
}

function strokeOf<E>(dom: PaintDom<E>, element: E): StrokePaint {
  const width = Number.parseFloat(dom.style(element, 'border-top-width'));
  const style = dom.style(element, 'border-top-style');
  if (style === 'none' || style === 'hidden' || !(width > 0)) {
    return NO_STROKE;
  }
  return {
    stroke: paintColor(dom, dom.style(element, 'border-top-color')),
    strokeWidth: width,
    dash: dashOf(style, width),
  };
}

function gradientOf<E>(dom: PaintDom<E>, css: string): [string, string] | null {
  const gradient = parseGradient(css);
  if (gradient === null) {
    return null;
  }
  return [paintColor(dom, gradient[0]) ?? 'none', paintColor(dom, gradient[1]) ?? 'none'];
}

function shadowOf<E>(dom: PaintDom<E>, css: string): ShadowPaint | null {
  const shadow = parseShadow(css);
  return shadow === null ? null : { ...shadow, color: paintColor(dom, shadow.color) ?? 'none' };
}

export function readBoxPaint<E>(dom: PaintDom<E>, element: E): BoxPaint {
  return {
    fill: paintColor(dom, dom.style(element, 'background-color')),
    gradient: gradientOf(dom, dom.style(element, 'background-image')),
    ...strokeOf(dom, element),
    opacity: Number.parseFloat(dom.style(element, 'opacity')),
    shadow: shadowOf(dom, dom.style(element, 'box-shadow')),
  };
}
