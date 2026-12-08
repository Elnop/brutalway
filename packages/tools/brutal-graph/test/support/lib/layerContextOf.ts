import type { LayerContext, ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { NO_LAYERS } from '#src/features/app/configs/AppConfig.ts';
import { layerContext } from '#src/features/app/lib/layerContext.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

export function layerContextOf(
  graph: Graph,
  changes: Partial<ViewState> = {},
  dispatch: (action: ViewAction) => void = () => undefined,
  view = 'simple',
): LayerContext {
  return layerContext(graph, viewStateOf(changes), dispatch, { ...NO_LAYERS, view });
}
