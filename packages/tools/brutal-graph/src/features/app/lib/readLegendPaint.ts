import type { LegendPaint, PaintDom } from '#src/features/app/AppTypes.ts';
import { EXPORT_LEGEND_SWATCH_GAP } from '#src/features/app/configs/AppConfig.ts';
import { elementFrame } from '#src/features/app/lib/elementFrame.ts';
import { readBoxPaint } from '#src/features/app/lib/readBoxPaint.ts';
import { readElementPaint } from '#src/features/app/lib/readElementPaint.ts';
import { readTextStyle } from '#src/features/app/lib/readTextStyle.ts';

const SWATCH_GAP = EXPORT_LEGEND_SWATCH_GAP;

function labelWidths<E>(dom: PaintDom<E>, root: E): number[] {
  return dom.all(root, '.bg-legend-entry').map((entry) => {
    const swatch = dom.all(entry, '.bg-legend-swatch')[0];
    const taken = (swatch === undefined ? 0 : dom.layoutWidth(swatch)) + SWATCH_GAP;
    return Math.max(0, dom.box(entry).w / elementFrame(dom, entry).scale - taken);
  });
}

export function readLegendPaint<E>(dom: PaintDom<E>, root: E): LegendPaint {
  const legend = dom.all(root, '.bg-legend')[0];
  if (legend === undefined) {
    return {
      frame: readBoxPaint(dom, root),
      label: readTextStyle(dom, root),
      labelWidths: [],
      swatches: [],
    };
  }
  return {
    frame: { ...readBoxPaint(dom, legend), shadow: null },
    label: readTextStyle(dom, legend),
    labelWidths: labelWidths(dom, root),
    swatches: dom
      .all(root, '.bg-legend-swatch')
      .map((swatch) =>
        dom.style(swatch, 'visibility') === 'hidden' ? null : readElementPaint(dom, swatch),
      ),
  };
}
