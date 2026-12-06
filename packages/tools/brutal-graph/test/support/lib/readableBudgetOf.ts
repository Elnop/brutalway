import type { FitFrame } from '#src/features/app/AppTypes.ts';
import { readableBudget } from '#src/features/app/lib/readableBudget.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function readableBudgetOf(graph: Graph, cwd: string, frame: FitFrame): number {
  return readableBudget(graph, { cwd, hideTests: true }, frame);
}
