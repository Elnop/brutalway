import type { LegendPaint, PaintDom } from '#src/features/app/AppTypes.ts';
import { readBoxPaint } from '#src/features/app/lib/readBoxPaint.ts';
import { readElementPaint } from '#src/features/app/lib/readElementPaint.ts';
import { readTextStyle } from '#src/features/app/lib/readTextStyle.ts';

export function readLegendPaint<E>(dom: PaintDom<E>, root: E): LegendPaint {
  const legend = dom.all(root, '.bg-legend')[0];
  if (legend === undefined) {
    return { frame: readBoxPaint(dom, root), label: readTextStyle(dom, root), swatches: [] };
  }
  return {
    frame: { ...readBoxPaint(dom, legend), shadow: null },
    label: readTextStyle(dom, legend),
    swatches: dom
      .all(root, '.bg-legend-swatch')
      .map((swatch) =>
        dom.style(swatch, 'visibility') === 'hidden' ? null : readElementPaint(dom, swatch),
      ),
  };
}
