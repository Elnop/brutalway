import { indexesOf } from '#src/features/app/lib/filePositions.ts';
import type { FilePositions } from '#src/features/app/AppTypes.ts';
import { pathComparator } from '#src/features/app/lib/pathComparator.ts';
import type { Comparison, Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function newCyclesOf(
  comparison: Comparison,
  positions: FilePositions,
  graph: Graph,
): number[][] {
  const compare = pathComparator(graph);
  return comparison.diff.cycles.appeared
    .map((cycle) => indexesOf(positions, cycle.files).toSorted(compare))
    .filter((group) => group.length > 0)
    .toSorted((left, right) => compare(left[0] ?? -1, right[0] ?? -1));
}

export function newCycleEdgePositions(graph: Graph, cycles: number[][]): Set<number> {
  const groups = cycles.map((group) => new Set(group));
  return new Set(
    graph.edges.flatMap((edge, position) =>
      edge.cycle && groups.some((group) => group.has(edge.from) && group.has(edge.to))
        ? [position]
        : [],
    ),
  );
}
