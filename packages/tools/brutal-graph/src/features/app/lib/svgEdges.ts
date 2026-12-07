import type { EdgePaint, EdgeStroke, Rect, SvgDefs } from '#src/features/app/AppTypes.ts';
import { svgAttributes } from '#src/features/app/lib/svgAttributes.ts';
import { edgeSpan } from '#src/features/app/lib/edgeSpan.ts';
import { meetsWindow } from '#src/features/app/lib/meetsWindow.ts';
import { arrowId } from '#src/features/app/lib/svgDefs.ts';
import { svgText } from '#src/features/app/lib/svgText.ts';

type EdgeDrawing = { stroke: EdgeStroke; paint: EdgePaint; scale: number };

function scaledDash(dash: string | null, scale: number): string | null {
  if (dash === null) {
    return null;
  }
  return dash
    .split(' ')
    .map((length) => Number.parseFloat(length) / scale)
    .join(' ');
}

function lineMarkup(drawing: EdgeDrawing, defs: SvgDefs): string {
  const { stroke, paint, scale } = drawing;
  const attributes = svgAttributes({
    x1: stroke.from.x,
    y1: stroke.from.y,
    x2: stroke.to.x,
    y2: stroke.to.y,
    stroke: paint.stroke,
    'stroke-width': paint.width / scale,
    'stroke-dasharray': scaledDash(paint.dash, scale),
    opacity: paint.opacity === 1 ? null : paint.opacity,
    'marker-end': `url(#${arrowId(defs, paint.stroke)})`,
  });
  return `<line${attributes}/>`;
}

function countMarkup({ stroke, paint }: EdgeDrawing): string {
  const { count } = paint;
  const text = stroke.decoration?.text;
  if (count === null || text === undefined) {
    return '';
  }
  const x = (stroke.from.x + stroke.to.x) / 2;
  const y = (stroke.from.y + stroke.to.y) / 2;
  return svgText({ text, x, y }, count, {
    'text-anchor': 'middle',
    stroke: count.halo,
    'stroke-width': count.haloWidth,
    'paint-order': 'stroke',
  });
}

function drawingsOf(
  strokes: EdgeStroke[],
  paints: EdgePaint[],
  frame: { scale: number; window: Rect },
): EdgeDrawing[] {
  return strokes.flatMap((stroke, index) => {
    const paint = paints[index];
    const drawn = paint !== undefined && meetsWindow(edgeSpan(stroke), frame.window);
    return drawn ? [{ stroke, paint, scale: frame.scale }] : [];
  });
}

export function svgEdges(
  strokes: EdgeStroke[],
  paints: EdgePaint[],
  frame: { scale: number; defs: SvgDefs; window: Rect },
): string {
  const drawings = drawingsOf(strokes, paints, frame);
  const lines = drawings.map((drawing) => lineMarkup(drawing, frame.defs));
  return [...lines, ...drawings.map((drawing) => countMarkup(drawing))].join('');
}
