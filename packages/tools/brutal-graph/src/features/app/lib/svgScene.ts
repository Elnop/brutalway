import type {
  ElementPaint,
  Rect,
  SceneModel,
  ScenePaints,
  SvgDefs,
} from '#src/features/app/AppTypes.ts';
import { meetsWindow } from '#src/features/app/lib/meetsWindow.ts';
import { svgEdges } from '#src/features/app/lib/svgEdges.ts';
import { svgElement } from '#src/features/app/lib/svgElement.ts';

type Placed = { rect: Rect } | { x: number; y: number };

type SceneDrawing = {
  model: SceneModel;
  paints: ScenePaints;
  scale: number;
  defs: SvgDefs;
  window: Rect;
};

const CARET_SIZE = 28;

function boundsOf(item: Placed): Rect {
  return 'rect' in item ? item.rect : { x: item.x, y: item.y, w: CARET_SIZE, h: CARET_SIZE };
}

function layerMarkup(items: Placed[], paints: ElementPaint[], drawing: SceneDrawing): string[] {
  return items.map((item, index) => {
    const paint = paints[index];
    const bounds = boundsOf(item);
    if (paint === undefined || !meetsWindow(bounds, drawing.window)) {
      return '';
    }
    return svgElement(paint, { x: bounds.x, y: bounds.y }, drawing.defs);
  });
}

function boxMarkup(drawing: SceneDrawing): string[] {
  const { model, paints } = drawing;
  const heads = layerMarkup(model.boxes, paints.heads, drawing);
  return layerMarkup(model.boxes, paints.boxes, drawing).flatMap((body, index) => [
    body,
    heads[index] ?? '',
  ]);
}

export function svgScene(drawing: SceneDrawing): string {
  const { model, paints } = drawing;
  const edges = svgEdges(model.edges, paints.edges, drawing);
  const nodes = layerMarkup(model.nodes, paints.nodes, drawing);
  const carets = layerMarkup(model.carets, paints.carets, drawing);
  return [...boxMarkup(drawing), edges, ...nodes, ...carets].join('');
}
