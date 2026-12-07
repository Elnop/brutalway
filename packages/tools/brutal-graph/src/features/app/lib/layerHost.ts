import type { LayerHost, LayerScope, ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { activeLayer } from '#src/features/app/lib/activeLayer.ts';
import { layerContext } from '#src/features/app/lib/layerContext.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function layerHost(
  scope: LayerScope,
  graph: Graph,
  state: ViewState,
  dispatch: (action: ViewAction) => void,
): LayerHost {
  const layer = activeLayer(scope.layers, scope.view, state.layer);
  return {
    scope,
    active: layer === null ? null : { layer, context: layerContext(graph, state, dispatch) },
  };
}
