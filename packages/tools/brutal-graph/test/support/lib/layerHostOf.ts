import type { LayerHost, LayerScope, ViewState } from '#src/features/app/AppTypes.ts';
import { layerHost } from '#src/features/app/lib/layerHost.ts';
import { NO_LAYERS } from '#src/features/app/configs/AppConfig.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function layerHostOf(
  graph: Graph,
  state: ViewState,
  scope: LayerScope = NO_LAYERS,
): LayerHost {
  return layerHost(scope, graph, state, () => undefined);
}
