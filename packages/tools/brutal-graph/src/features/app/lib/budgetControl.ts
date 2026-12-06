import type { BudgetControl, ViewState } from '#src/features/app/AppTypes.ts';
import { effectiveBudget } from '#src/features/app/lib/effectiveBudget.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function budgetControl(graph: Graph, state: ViewState): BudgetControl {
  return { auto: state.budget === null, value: effectiveBudget(graph, state, state.cwd) };
}
