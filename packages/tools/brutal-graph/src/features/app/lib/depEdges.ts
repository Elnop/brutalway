import type { ItemKey, Structure, VisibleEdge } from '#src/features/app/AppTypes.ts';
import type { Graph, GraphExternalEdge } from '#src/shared/graph-format/GraphTypes.ts';

function counted(
  aggregated: Map<string, VisibleEdge>,
  [a, b]: [ItemKey, ItemKey],
  position: number,
): void {
  const known = aggregated.get(`${a}|${b}`) ?? { a, b, n: 0, graphEdges: [], depEdges: [] };
  aggregated.set(`${a}|${b}`, {
    ...known,
    n: known.n + 1,
    depEdges: [...(known.depEdges ?? []), position],
  });
}

function endsOf(
  structure: Structure,
  keys: Map<number, ItemKey>,
  edge: GraphExternalEdge,
): [ItemKey, ItemKey] | null {
  const from = structure.leafOf.get(edge.from);
  const to = keys.get(edge.to);
  return from === undefined || to === undefined ? null : [from, to];
}

export function depEdges(graph: Graph, structure: Structure): VisibleEdge[] {
  const keys = new Map(structure.deps.map((dep) => [dep.index, dep.key]));
  const aggregated = new Map<string, VisibleEdge>();
  for (const [position, edge] of graph.externalEdges.entries()) {
    const ends = endsOf(structure, keys, edge);
    if (ends !== null) {
      counted(aggregated, ends, position);
    }
  }
  return [...aggregated.values()];
}
