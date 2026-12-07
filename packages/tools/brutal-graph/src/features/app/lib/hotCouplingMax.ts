import type { ItemKey, Structure } from '#src/features/app/AppTypes.ts';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function hotCouplingMax(
  graph: Graph,
  structure: Structure,
  folderKeys: ReadonlySet<ItemKey>,
): number {
  return visibleEdges(graph, structure)
    .filter((edge) => folderKeys.has(edge.a) && folderKeys.has(edge.b))
    .reduce((max, edge) => Math.max(max, edge.n), 0);
}
