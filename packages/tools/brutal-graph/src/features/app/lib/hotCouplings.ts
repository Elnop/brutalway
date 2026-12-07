import type { HotCoupling, ItemKey, Structure, VisibleEdge } from '#src/features/app/AppTypes.ts';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function edgeKey(a: ItemKey, b: ItemKey): string {
  return `${a}|${b}`;
}

function couplingOf(edge: VisibleEdge, reverse: number | undefined): HotCoupling {
  if (reverse === undefined) {
    return { label: String(edge.n), value: edge.n };
  }
  return {
    label: edge.a < edge.b ? `${edge.n} ⇄ ${reverse}` : null,
    value: Math.max(edge.n, reverse),
  };
}

export function hotCouplings(
  graph: Graph,
  structure: Structure,
  folderKeys: ReadonlySet<ItemKey>,
): Map<string, HotCoupling> {
  const between = visibleEdges(graph, structure).filter(
    (edge) => folderKeys.has(edge.a) && folderKeys.has(edge.b),
  );
  const counts = new Map(between.map((edge) => [edgeKey(edge.a, edge.b), edge.n]));
  return new Map(
    between.map((edge) => [
      edgeKey(edge.a, edge.b),
      couplingOf(edge, counts.get(edgeKey(edge.b, edge.a))),
    ]),
  );
}

export function hotCouplingKey(edge: VisibleEdge): string {
  return edgeKey(edge.a, edge.b);
}
