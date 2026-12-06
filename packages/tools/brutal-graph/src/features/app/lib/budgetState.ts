import type { ViewState } from '#src/features/app/AppTypes.ts';
import { clampBudget } from '#src/features/app/lib/budgetSetting.ts';
import { keepVisibleSelection } from '#src/features/app/lib/keepVisibleSelection.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function budgetState(graph: Graph, state: ViewState, value: number | null): ViewState {
  const budget = value === null ? null : clampBudget(value);
  return keepVisibleSelection(graph, { ...state, budget });
}
