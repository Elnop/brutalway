import type { LayerContext, ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { shownStructureOfState } from '#src/features/app/lib/shownStructureOfState.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function layerContext(
  graph: Graph,
  state: ViewState,
  dispatch: (action: ViewAction) => void,
  view: string,
): LayerContext {
  return {
    view,
    graph,
    state,
    structure: () => stateStructure(graph, state),
    shown: () => shownStructureOfState(graph, state),
    layerState: state.layerState,
    select: (key) => dispatch({ type: 'select', key }),
    dispatch,
  };
}
