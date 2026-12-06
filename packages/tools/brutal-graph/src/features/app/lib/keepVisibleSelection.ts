import type { ViewState } from '#src/features/app/AppTypes.ts';
import { itemOf } from '#src/features/app/lib/itemOf.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function keepVisibleSelection(graph: Graph, state: ViewState): ViewState {
  if (state.selected === null || itemOf(stateStructure(graph, state), state.selected)) {
    return state;
  }
  return { ...state, selected: null };
}
