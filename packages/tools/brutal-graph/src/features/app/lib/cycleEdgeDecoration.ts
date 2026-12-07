import type { EdgeDecoration, LayerContext, VisibleEdge } from '#src/features/app/AppTypes.ts';

export function cycleEdgeDecoration(
  context: LayerContext,
  edge: VisibleEdge,
): EdgeDecoration | null {
  return edge.graphEdges.some((position) => context.graph.edges[position]?.cycle ?? false)
    ? { className: 'bg-edge-cycle' }
    : null;
}
