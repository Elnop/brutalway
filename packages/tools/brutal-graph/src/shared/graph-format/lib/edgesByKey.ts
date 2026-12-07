import type { DiffEdge, Graph, PathMapper } from '#src/shared/graph-format/GraphTypes.ts';

export function edgesByKey(graph: Graph, pathOf: PathMapper): Map<string, DiffEdge> {
  const entries = graph.edges.flatMap((edge) => {
    const from = graph.files[edge.from]?.path;
    const to = graph.files[edge.to]?.path;
    if (from === undefined || to === undefined) {
      return [];
    }
    const item: DiffEdge = { from: pathOf(from), to: pathOf(to), kind: edge.kind };
    return [[`${item.from}\0${item.to}\0${item.kind}`, item] as const];
  });
  return new Map(entries);
}
