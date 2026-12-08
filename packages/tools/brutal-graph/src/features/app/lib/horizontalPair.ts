import type { RingDrawing } from '#src/features/app/AppTypes.ts';

type Point = [number, number];

function turned([x, y]: Point): Point {
  return [y, x];
}

export function horizontalPair(drawing: RingDrawing): RingDrawing {
  if (drawing.nodes.length !== 2) {
    return drawing;
  }
  return {
    ...drawing,
    nodes: drawing.nodes.map((node) => ({ ...node, x: node.y, y: node.x })),
    lines: drawing.lines.map((line) => ({
      ...line,
      points: line.points.map(turned),
      arrow: line.arrow.map(turned),
      label: line.label === null ? null : { x: line.label.y, y: line.label.x },
    })),
  };
}
