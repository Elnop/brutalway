import type { ExternalUse } from '#src/features/analysis/types/ExternalsTypes.ts';
import type { GraphExternalEdge } from '#src/shared/graph-format/GraphTypes.ts';

export function addExternalUse(
  edges: Map<string, GraphExternalEdge>,
  ends: { from: number; to: number },
  use: ExternalUse,
): void {
  const key = `${ends.from}:${ends.to}:${use.edgeKind}`;
  const edge = edges.get(key) ?? { ...ends, kind: use.edgeKind, locations: [] };
  edge.locations.push(use.location);
  edges.set(key, edge);
}
