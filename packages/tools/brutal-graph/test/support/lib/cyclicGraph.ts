import { markCycles } from '#src/features/analysis/lib/markCycles.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

export function cyclicGraph(paths: string[], edges: Array<[string, string]>): Graph {
  const graph = syntheticGraph(paths, edges);
  const flags = markCycles(graph.files.length, graph.edges);
  return {
    ...graph,
    edges: graph.edges.map((edge, position) => ({ ...edge, cycle: flags[position] ?? false })),
  };
}
