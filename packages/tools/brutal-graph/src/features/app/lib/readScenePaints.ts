import type {
  ElementPaint,
  PaintDom,
  SceneModel,
  ScenePaints,
  ThemePaint,
} from '#src/features/app/AppTypes.ts';
import { inkColor } from '#src/features/app/lib/paintColor.ts';
import { readEdgePaints } from '#src/features/app/lib/readEdgePaints.ts';
import { readElementPaint } from '#src/features/app/lib/readElementPaint.ts';
import { readLegendPaint } from '#src/features/app/lib/readLegendPaint.ts';

function themeColor<E>(
  dom: PaintDom<E>,
  element: E | undefined,
  fallback: E,
  name: string,
): string {
  return inkColor(dom, dom.style(element ?? fallback, name));
}

function readTheme<E>(dom: PaintDom<E>, section: E): ThemePaint {
  const viewport = dom.all(section, '.bg-viewport')[0];
  const legend = dom.all(section, '.bg-legend')[0];
  return {
    canvas: themeColor(dom, viewport, section, 'background-color'),
    chrome: themeColor(dom, section, section, 'background-color'),
    rule: themeColor(dom, legend, section, 'border-top-color'),
    ink: themeColor(dom, section, section, 'color'),
    sansFamily: dom.style(section, 'font-family'),
  };
}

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
    theme: readTheme(dom, section),
  };
  assertAligned(paints, model);
  return paints;
}
