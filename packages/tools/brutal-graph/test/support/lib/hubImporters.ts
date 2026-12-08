import type { Neighbour } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function hubImporters(graph: Graph): Neighbour[] {
  return graph.edges.map((edge) => ({ file: edge.from, typeOnly: false }));
}
