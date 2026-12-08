import type {
  LayerContext,
  LayerScope,
  ViewAction,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import { shownStructureOfState } from '#src/features/app/lib/shownStructureOfState.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function layerContext(
  graph: Graph,
  state: ViewState,
  dispatch: (action: ViewAction) => void,
  scope: LayerScope,
): LayerContext {
  const touchedKeys = scope.overlay?.touchedKeys ?? null;
  return {
    view: scope.view,
    graph,
    state,
    structure: () => stateStructure(graph, state),
    shown: () => shownStructureOfState(graph, state, touchedKeys),
    layerState: state.layerState,
    select: (key) => dispatch({ type: 'select', key }),
    dispatch,
  };
}
