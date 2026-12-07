import type {
  ActiveLayer,
  Ghosts,
  SceneInput,
  SceneModel,
  SceneView,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import { drawnGraph } from '#src/features/app/lib/drawnGraph.ts';
import { fitTarget } from '#src/features/app/lib/fitTarget.ts';
import { headEdges } from '#src/features/app/lib/headEdges.ts';
import { layoutBoxes } from '#src/features/app/lib/layoutBoxes.ts';
import { sceneFocus } from '#src/features/app/lib/sceneFocus.ts';
import { sceneModel } from '#src/features/app/lib/sceneModel.ts';
import { shownStructure } from '#src/features/app/lib/shownStructure.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type SceneParts = Pick<SceneInput, 'structure' | 'edges' | 'focus' | 'scene' | 'path'>;

type Drawing = { head: Graph; drawn: Graph };

function modelOf(
  drawing: Drawing,
  state: ViewState,
  layer: ActiveLayer | null,
  parts: SceneParts,
): SceneModel {
  const { head, drawn } = drawing;
  const { selected, query } = state;
  return sceneModel({ ...parts, graph: drawn, head, selected, query, layer });
}

type Shown = { structure: SceneParts['structure']; edges: SceneParts['edges'] };

type Focused = ReturnType<typeof sceneFocus>;

function layoutOf(shown: Shown, focused: Focused, state: ViewState, layer: ActiveLayer | null) {
  const structure = shownStructure(shown.structure, {
    focus: focused.focus,
    hideInactive: state.hideInactive,
    layer,
    path: focused.path,
  });
  return layoutBoxes(structure, shown.edges);
}

function viewOf(
  drawing: Drawing,
  state: ViewState,
  layer: ActiveLayer | null,
  shown: Shown,
): SceneView {
  const { structure, edges } = shown;
  const focused = sceneFocus(drawing.head, state, structure, headEdges(edges, drawing.head));
  const scene = layoutOf(shown, focused, state, layer);
  const parts = { ...shown, focus: focused.focus, scene, path: focused.path };
  return {
    structure,
    focus: focused.focus,
    scene,
    model: modelOf(drawing, state, layer, parts),
    fit: fitTarget(scene, focused.focus, state.hideInactive),
  };
}

export function sceneView(
  head: Graph,
  state: ViewState,
  layer: ActiveLayer | null,
  ghosts?: Ghosts,
): SceneView {
  const drawn = ghosts === undefined ? head : drawnGraph(head, ghosts);
  const structure = stateStructure(drawn, state);
  return viewOf({ head, drawn }, state, layer, {
    structure,
    edges: visibleEdges(drawn, structure),
  });
}
