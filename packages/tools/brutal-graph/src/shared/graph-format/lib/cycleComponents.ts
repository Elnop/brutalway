import { cycleParents, rootOf } from '#src/shared/graph-format/lib/cycleParents.ts';
import type { Graph, GraphEdge } from '#src/shared/graph-format/GraphTypes.ts';

function addToGroup(members: Map<number, Set<number>>, root: number, edge: GraphEdge): void {
  const group = members.get(root) ?? new Set<number>();
  group.add(edge.from).add(edge.to);
  members.set(root, group);
}

export function cycleComponents(graph: Graph): Map<number, Set<number>> {
  const cycleEdges = graph.edges.filter((edge) => edge.cycle);
  const parents = cycleParents(graph.files.length, cycleEdges);
  const members = new Map<number, Set<number>>();
  for (const edge of cycleEdges) {
    addToGroup(members, rootOf(parents, edge.from), edge);
  }
  return members;
}
