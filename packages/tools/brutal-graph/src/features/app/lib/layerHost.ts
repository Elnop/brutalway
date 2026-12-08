import type {
  ActiveLayer,
  LayerHost,
  LayerScope,
  ViewAction,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import { activeLayer } from '#src/features/app/lib/activeLayer.ts';
import { composeLayers } from '#src/features/app/lib/composeLayers.ts';
import { layerContext } from '#src/features/app/lib/layerContext.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function layerHost(
  scope: LayerScope,
  graph: Graph,
  state: ViewState,
  dispatch: (action: ViewAction) => void,
): LayerHost {
  const layer = activeLayer(scope.layers, scope.view, state.layer);
  const context = layerContext(graph, state, dispatch, scope.view);
  const active: ActiveLayer | null = layer === null ? null : { layer, context };
  const overlay = scope.overlay === undefined ? null : { layer: scope.overlay.layer, context };
  return { scope, active, composed: composeLayers(overlay, active) };
}
