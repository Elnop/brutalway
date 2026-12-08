import { START_VIEW } from '#src/features/app/configs/AppConfig.ts';
import type {
  DocumentInput,
  DrawingContent,
  ExportDocument,
  ExportFrame,
  PaintDom,
  Rect,
} from '#src/features/app/AppTypes.ts';
import { documentSvg } from '#src/features/app/lib/documentSvg.ts';
import { exportFrame } from '#src/features/app/lib/exportFrame.ts';
import { inlineSvg } from '#src/features/app/lib/inlineSvg.ts';
import { legendMeasures } from '#src/features/app/lib/legendMeasures.ts';
import { readLegendPaint } from '#src/features/app/lib/readLegendPaint.ts';
import { readTheme } from '#src/features/app/lib/readTheme.ts';

function boundsOf(viewBox: string | null): Rect | null {
  const numbers = (viewBox ?? '')
    .trim()
    .split(/[\s,]+/u)
    .map(Number);
  if (numbers.length !== 4 || numbers.some((value) => !Number.isFinite(value))) {
    return null;
  }
  return { x: numbers[0] ?? 0, y: numbers[1] ?? 0, w: numbers[2] ?? 0, h: numbers[3] ?? 0 };
}

function frameOf(bounds: Rect, legend: DocumentInput['legend']): ExportFrame {
  return exportFrame({
    framing: 'all',
    view: START_VIEW,
    viewport: { w: 0, h: 0 },
    bounds,
    legend: legendMeasures(legend.entries, legend.paint),
  });
}

function documentOf<E>(
  dom: PaintDom<E>,
  root: E,
  content: DrawingContent,
  drawing: { svg: E; bounds: Rect },
): ExportDocument {
  const legend = { entries: content.legend, paint: readLegendPaint(dom, root) };
  const frame = frameOf(drawing.bounds, legend);
  const theme = readTheme(dom, root, '.bg-drawing');
  return {
    title: content.title,
    frame,
    svg: documentSvg({
      title: content.title,
      theme,
      legend,
      frame,
      scene: () => inlineSvg(dom, drawing.svg),
    }),
  };
}

export function drawingExport<E>(
  dom: PaintDom<E>,
  root: E,
  content: DrawingContent,
): ExportDocument | null {
  const svg = dom.all(root, '.bg-drawing svg')[0];
  const bounds = svg === undefined ? null : boundsOf(dom.attribute(svg, 'viewBox'));
  return svg === undefined || bounds === null
    ? null
    : documentOf(dom, root, content, { svg, bounds });
}
