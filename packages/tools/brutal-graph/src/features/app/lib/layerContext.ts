import type { LayerContext, ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function layerContext(
  graph: Graph,
  state: ViewState,
  dispatch: (action: ViewAction) => void,
): LayerContext {
  return {
    graph,
    state,
    layerState: state.layerState,
    select: (key) => dispatch({ type: 'select', key }),
    dispatch,
  };
}
