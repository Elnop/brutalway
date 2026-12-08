import { BACKDROP_BUDGET } from '#src/features/app/configs/AppConfig.ts';
import type { SceneView } from '#src/features/app/AppTypes.ts';
import { sceneView } from '#src/features/app/lib/sceneView.ts';
import { initialViewState } from '#src/features/app/lib/viewReducer.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function backdropScene(graph: Graph): SceneView {
  return sceneView(graph, { ...initialViewState(), budget: BACKDROP_BUDGET }, null);
}
