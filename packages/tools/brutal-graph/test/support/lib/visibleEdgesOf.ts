import type { LayerContext, VisibleEdge } from '#src/features/app/AppTypes.ts';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';

export function visibleEdgesOf(context: LayerContext): VisibleEdge[] {
  return visibleEdges(context.graph, context.structure());
}
