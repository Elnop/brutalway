import type { DiffExternalEdge, Graph, PathMapper } from '#src/shared/graph-format/GraphTypes.ts';

export function externalEdgesByKey(
  graph: Graph,
  pathOf: PathMapper,
): Map<string, DiffExternalEdge> {
  const entries = graph.externalEdges.flatMap((edge) => {
    const path = graph.files[edge.from]?.path;
    const externalId = graph.externals[edge.to]?.id;
    if (path === undefined || externalId === undefined) {
      return [];
    }
    const item: DiffExternalEdge = { path: pathOf(path), externalId, kind: edge.kind };
    return [[`${item.path}\0${item.externalId}\0${item.kind}`, item] as const];
  });
  return new Map(entries);
}
