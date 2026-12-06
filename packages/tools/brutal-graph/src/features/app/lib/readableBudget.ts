import type { BudgetScope, FitFrame } from '#src/features/app/AppTypes.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import { searchBudget } from '#src/features/app/lib/searchBudget.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const remembered = new WeakMap<Graph, Map<string, number>>();

export function readableBudget(graph: Graph, scope: BudgetScope, frame: FitFrame): number {
  const known = remembered.get(graph) ?? new Map<string, number>();
  remembered.set(graph, known);
  const key = JSON.stringify([scope, frame]);
  const cached = known.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const index = folderIndex(graph, scope.hideTests);
  const budget = searchBudget({ graph, index, cwd: scope.cwd, frame });
  known.set(key, budget);
  return budget;
}
