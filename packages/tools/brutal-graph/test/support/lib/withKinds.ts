import type { Graph, GraphEdge, ImportKind } from '#src/shared/graph-format/GraphTypes.ts';

export function withKinds(graph: Graph, kinds: ImportKind[]): Graph {
  const base = graph.edges[0];
  const reverse: GraphEdge[] = graph.edges.slice(1);
  const extra = kinds.map((kind): GraphEdge => ({ ...base, kind }));
  return { ...graph, edges: [...extra, ...reverse] };
}
