import { cycleParents, rootOf } from '#src/features/app/lib/cycleParents.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function cycleComponents(graph: Graph): Map<number, Set<number>> {
  const cycleEdges = graph.edges.filter((edge) => edge.cycle);
  const parents = cycleParents(graph.files.length, cycleEdges);
  const members = new Map<number, Set<number>>();
  for (const edge of cycleEdges) {
    const root = rootOf(parents, edge.from);
    members.set(root, new Set([...(members.get(root) ?? []), edge.from, edge.to]));
  }
  return members;
}
