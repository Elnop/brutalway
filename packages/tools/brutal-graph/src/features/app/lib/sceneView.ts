import type {
  ActiveLayer,
  SceneInput,
  SceneModel,
  SceneView,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import { fitTarget } from '#src/features/app/lib/fitTarget.ts';
import { layoutBoxes } from '#src/features/app/lib/layoutBoxes.ts';
import { sceneFocus } from '#src/features/app/lib/sceneFocus.ts';
import { sceneModel } from '#src/features/app/lib/sceneModel.ts';
import { shownStructure } from '#src/features/app/lib/shownStructure.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type SceneParts = Pick<SceneInput, 'structure' | 'edges' | 'focus' | 'scene' | 'path'>;

function modelOf(
  graph: Graph,
  state: ViewState,
  layer: ActiveLayer | null,
  parts: SceneParts,
): SceneModel {
  return sceneModel({ ...parts, graph, selected: state.selected, query: state.query, layer });
}

export function sceneView(graph: Graph, state: ViewState, layer: ActiveLayer | null): SceneView {
  const structure = stateStructure(graph, state);
  const edges = visibleEdges(graph, structure);
  const shown = sceneFocus(graph, state, structure, edges);
  const scene = layoutBoxes(
    shownStructure(structure, {
      focus: shown.focus,
      hideInactive: state.hideInactive,
      layer,
      path: shown.path,
    }),
    edges,
  );
  const parts = { structure, edges, focus: shown.focus, scene, path: shown.path };
  return {
    structure,
    focus: shown.focus,
    scene,
    model: modelOf(graph, state, layer, parts),
    fit: fitTarget(scene, shown.focus, state.hideInactive),
  };
}
