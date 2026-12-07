import type { CountPaint, EdgePaint, EdgeStroke, PaintDom } from '#src/features/app/AppTypes.ts';
import { inkColor } from '#src/features/app/lib/paintColor.ts';
import { readTextStyle } from '#src/features/app/lib/readTextStyle.ts';

const LINES = '.bg-stage .bg-edge';
const COUNTS = '.bg-stage .bg-edge-count';

function dashOf(css: string): string | null {
  const lengths = css
    .split(/[\s,]+/u)
    .map(Number.parseFloat)
    .filter(Number.isFinite);
  return lengths.length === 0 ? null : lengths.join(' ');
}

function countOf<E>(dom: PaintDom<E>, element: E): CountPaint {
  return {
    ...readTextStyle(dom, element, 'fill'),
    halo: inkColor(dom, dom.style(element, 'stroke')),
    haloWidth: Number.parseFloat(dom.style(element, 'stroke-width')),
  };
}

export function readEdgePaints<E>(dom: PaintDom<E>, root: E, strokes: EdgeStroke[]): EdgePaint[] {
  const lines = dom.all(root, LINES);
  const counts = dom.all(root, COUNTS);
  const counted = strokes.map((stroke) => stroke.decoration?.text !== undefined);
  return lines.map((line, index) => {
    const rank = counted.slice(0, index).filter(Boolean).length;
    const countElement = counted[index] ? counts[rank] : undefined;
    return {
      stroke: inkColor(dom, dom.style(line, 'stroke')),
      width: Number.parseFloat(dom.style(line, 'stroke-width')),
      dash: dashOf(dom.style(line, 'stroke-dasharray')),
      opacity: Number.parseFloat(dom.style(line, 'opacity')),
      count: countElement === undefined ? null : countOf(dom, countElement),
    };
  });
}
