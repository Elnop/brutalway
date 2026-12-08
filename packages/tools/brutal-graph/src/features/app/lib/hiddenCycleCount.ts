import { cyclesOf } from '#src/features/app/lib/cyclesOf.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function hiddenCycleCount(graph: Graph): number {
  const visibleFiles = new Set(cyclesOf(graph, true).flat());
  return cyclesOf(graph, false).filter((cycle) => !cycle.some((file) => visibleFiles.has(file)))
    .length;
}
