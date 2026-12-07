import type { ItemKey, Structure, VisibleEdge } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function counted(aggregated: Map<string, VisibleEdge>, a: ItemKey, b: ItemKey): void {
  const known = aggregated.get(`${a}|${b}`) ?? { a, b, n: 0, graphEdges: [] };
  aggregated.set(`${a}|${b}`, { ...known, n: known.n + 1 });
}

export function depEdges(graph: Graph, structure: Structure): VisibleEdge[] {
  const keys = new Map(structure.deps.map((dep) => [dep.index, dep.key]));
  const aggregated = new Map<string, VisibleEdge>();
  for (const edge of graph.externalEdges) {
    const from = structure.leafOf.get(edge.from);
    const to = keys.get(edge.to);
    if (from !== undefined && to !== undefined) {
      counted(aggregated, from, to);
    }
  }
  return [...aggregated.values()];
}
