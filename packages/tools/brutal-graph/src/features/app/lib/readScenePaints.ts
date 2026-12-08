import type {
  ElementPaint,
  PaintDom,
  SceneModel,
  ScenePaints,
} from '#src/features/app/AppTypes.ts';
import { readEdgePaints } from '#src/features/app/lib/readEdgePaints.ts';
import { readElementPaint } from '#src/features/app/lib/readElementPaint.ts';
import { readLegendPaint } from '#src/features/app/lib/readLegendPaint.ts';
import { readTheme } from '#src/features/app/lib/readTheme.ts';

function readLayer<E>(dom: PaintDom<E>, section: E, selector: string): ElementPaint[] {
  return dom.all(section, selector).map((element) => readElementPaint(dom, element));
}

function assertAligned(paints: ScenePaints, model: SceneModel): void {
  const pairs: Array<[string, number, number]> = [
    ['boxes', paints.boxes.length, model.boxes.length],
    ['box heads', paints.heads.length, model.boxes.length],
    ['nodes', paints.nodes.length, model.nodes.length],
    ['carets', paints.carets.length, model.carets.length],
    ['edges', paints.edges.length, model.edges.length],
  ];
  const mismatch = pairs.find(([, drawn, expected]) => drawn !== expected);
  if (mismatch !== undefined) {
    throw new Error(
      `Scene out of sync: ${mismatch[1]} ${mismatch[0]} drawn, ${mismatch[2]} expected`,
    );
  }
}

export function readScenePaints<E>(dom: PaintDom<E>, section: E, model: SceneModel): ScenePaints {
  const paints = {
    boxes: readLayer(dom, section, '.bg-stage > .bg-box'),
    heads: readLayer(dom, section, '.bg-stage > .bg-box-head'),
    nodes: readLayer(dom, section, '.bg-stage > .bg-node'),
    carets: readLayer(dom, section, '.bg-stage > .bg-caret'),
    edges: readEdgePaints(dom, section, model.edges),
    legend: readLegendPaint(dom, section),
    theme: readTheme(dom, section, '.bg-viewport'),
  };
  assertAligned(paints, model);
  return paints;
}
