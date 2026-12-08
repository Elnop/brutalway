import type { RingDrawing, RingEdge, RingNode } from '#src/features/app/AppTypes.ts';
import { ringNodes, ringSize } from '#src/features/app/lib/ringGeometry.ts';
import { ringLine } from '#src/features/app/lib/ringLine.ts';
import { ringOrder } from '#src/features/app/lib/ringOrder.ts';

function areNeighbours(order: number[], edge: RingEdge): boolean {
  const gap = Math.abs(order.indexOf(edge.from) - order.indexOf(edge.to));
  return gap === 1 || gap === order.length - 1;
}

function linesOf(order: number[], nodes: RingNode[], edges: RingEdge[]): RingDrawing['lines'] {
  const nodeOf = new Map(nodes.map((node) => [node.file, node] as const));
  const centre = ringSize(order.length) / 2;
  const reversed = new Set(edges.map((edge) => `${edge.to}>${edge.from}`));
  return edges.flatMap((edge) => {
    const from = nodeOf.get(edge.from);
    const to = nodeOf.get(edge.to);
    if (from === undefined || to === undefined) {
      return [];
    }
    const mirrored = reversed.has(`${edge.from}>${edge.to}`) && edge.from !== edge.to;
    return [ringLine(edge, { from, to, centre }, mirrored, !areNeighbours(order, edge))];
  });
}

export function ringLayout(files: number[], edges: RingEdge[]): RingDrawing {
  const order = ringOrder(files, edges);
  const nodes = ringNodes(order);
  const size = ringSize(order.length);
  return { nodes, lines: linesOf(order, nodes, edges), width: size, height: size };
}
