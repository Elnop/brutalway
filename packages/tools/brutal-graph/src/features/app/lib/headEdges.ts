import type { VisibleEdge } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function isGhostOnly(edge: VisibleEdge, head: Graph): boolean {
  const deps = edge.depEdges ?? [];
  const aggregated = edge.graphEdges.length + deps.length > 0;
  const filesGhost = edge.graphEdges.every((position) => position >= head.edges.length);
  const depsGhost = deps.every((position) => position >= head.externalEdges.length);
  return aggregated && filesGhost && depsGhost;
}

export function headEdges(edges: VisibleEdge[], head: Graph): VisibleEdge[] {
  return edges.filter((edge) => !isGhostOnly(edge, head));
}
