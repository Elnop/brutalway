import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function isShown(graph: Graph, hideTests: boolean, file: number): boolean {
  return !(hideTests && graph.files[file]?.role === 'test');
}

export function followers(graph: Graph, hideTests: boolean): number[][] {
  const next: number[][] = graph.files.map(() => []);
  for (const edge of graph.edges) {
    if (isShown(graph, hideTests, edge.from) && isShown(graph, hideTests, edge.to)) {
      next[edge.from]?.push(edge.to);
    }
  }
  return next;
}
