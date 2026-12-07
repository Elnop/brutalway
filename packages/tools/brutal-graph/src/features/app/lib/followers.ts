import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function followers(graph: Graph): number[][] {
  const next: number[][] = graph.files.map(() => []);
  for (const edge of graph.edges) {
    next[edge.from]?.push(edge.to);
  }
  return next;
}
