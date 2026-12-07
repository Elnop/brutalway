import type { FilePositions } from '#src/features/app/AppTypes.ts';
import type { Comparison, GraphEdge } from '#src/shared/graph-format/GraphTypes.ts';

export function ghostEdges(comparison: Comparison, positions: FilePositions): GraphEdge[] {
  return comparison.diff.edges.removed.flatMap((edge) => {
    const from = positions.get(edge.from);
    const to = positions.get(edge.to);
    return from === undefined || to === undefined
      ? []
      : [{ from, to, kind: edge.kind, cycle: false }];
  });
}
