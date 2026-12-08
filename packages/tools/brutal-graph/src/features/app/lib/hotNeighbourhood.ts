import { hotNeighbours } from '#src/features/app/lib/hotNeighbours.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function hotNeighbourhood(
  graph: Graph,
  centre: number | null,
  hideTests: boolean,
): number[] {
  if (centre === null) {
    return [];
  }
  const { importers, imports } = hotNeighbours(graph, centre, hideTests);
  return [centre, ...importers.map((entry) => entry.file), ...imports.map((entry) => entry.file)];
}
