import { cyclesOf } from '#src/features/app/lib/cyclesOf.ts';
import { plural } from '#src/features/app/lib/plural.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function cyclesFigure(graph: Graph): string {
  return plural(cyclesOf(graph, true).length, 'cycle', 'cycles');
}
