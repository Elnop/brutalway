import type { Comparison, Graph, GraphEdge } from '#src/shared/graph-format/GraphTypes.ts';

function edgeKey(graph: Graph, edge: GraphEdge): string {
  return `${graph.files[edge.from]?.path}\0${graph.files[edge.to]?.path}\0${edge.kind}`;
}

export function addedEdgePositions({ head, diff }: Comparison): Set<number> {
  const added = new Set(diff.edges.added.map((edge) => `${edge.from}\0${edge.to}\0${edge.kind}`));
  return new Set(
    head.edges.flatMap((edge, position) => (added.has(edgeKey(head, edge)) ? [position] : [])),
  );
}
