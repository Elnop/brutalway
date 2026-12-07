import type {
  ElementPaint,
  Point,
  SceneModel,
  ScenePaints,
  SvgDefs,
} from '#src/features/app/AppTypes.ts';
import { svgEdges } from '#src/features/app/lib/svgEdges.ts';
import { svgElement } from '#src/features/app/lib/svgElement.ts';

type Placed = { rect: Point } | Point;

type SceneDrawing = { model: SceneModel; paints: ScenePaints; scale: number; defs: SvgDefs };

function originOf(item: Placed): Point {
  return 'rect' in item ? { x: item.rect.x, y: item.rect.y } : { x: item.x, y: item.y };
}

function layerMarkup(items: Placed[], paints: ElementPaint[], defs: SvgDefs): string[] {
  return items.map((item, index) => {
    const paint = paints[index];
    return paint === undefined ? '' : svgElement(paint, originOf(item), defs);
  });
}

function boxMarkup({ model, paints, defs }: SceneDrawing): string[] {
  const heads = layerMarkup(model.boxes, paints.heads, defs);
  return layerMarkup(model.boxes, paints.boxes, defs).flatMap((body, index) => [
    body,
    heads[index] ?? '',
  ]);
}

export function svgScene(drawing: SceneDrawing): string {
  const { model, paints } = drawing;
  const edges = svgEdges(model.edges, paints.edges, drawing);
  const nodes = layerMarkup(model.nodes, paints.nodes, drawing.defs);
  const carets = layerMarkup(model.carets, paints.carets, drawing.defs);
  return [...boxMarkup(drawing), edges, ...nodes, ...carets].join('');
}
