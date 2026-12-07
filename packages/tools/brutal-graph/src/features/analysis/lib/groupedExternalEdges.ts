import { compareText } from '#src/features/analysis/lib/compareText.ts';
import { addExternalUse } from '#src/features/analysis/lib/addExternalUse.ts';
import { externalOfUse } from '#src/features/analysis/lib/externalOfUse.ts';
import type { PlacedUse } from '#src/features/analysis/types/ExternalsTypes.ts';
import type { ExternalLocation, GraphExternalEdge } from '#src/shared/graph-format/GraphTypes.ts';

function compareLocations(a: ExternalLocation, b: ExternalLocation): number {
  return a.line - b.line || a.column - b.column;
}

export function groupedExternalEdges(
  uses: PlacedUse[],
  indexOfId: Map<string, number>,
): GraphExternalEdge[] {
  const edges = new Map<string, GraphExternalEdge>();
  for (const { from, use } of uses) {
    const to = indexOfId.get(externalOfUse(use).id) ?? 0;
    addExternalUse(edges, { from, to }, use);
  }
  return [...edges.values()]
    .map((edge) => ({ ...edge, locations: edge.locations.toSorted(compareLocations) }))
    .toSorted((a, b) => a.from - b.from || a.to - b.to || compareText(a.kind, b.kind));
}
