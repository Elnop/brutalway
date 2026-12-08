import { BUDGET } from '#src/features/app/configs/AppConfig.ts';
import type { ViewState } from '#src/features/app/AppTypes.ts';
import { readableBudget } from '#src/features/app/lib/readableBudget.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function effectiveBudget(graph: Graph, state: ViewState, cwd: string): number {
  if (state.budget !== null) {
    return state.budget;
  }
  if (state.frame === null) {
    return BUDGET;
  }
  return readableBudget(graph, { cwd, hideTests: state.hideTests }, state.frame);
}
