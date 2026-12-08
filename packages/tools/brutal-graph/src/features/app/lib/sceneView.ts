import type {
  ActiveLayer,
  ChangesOverlay,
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
import { focusPrunes, shownScopeOf } from '#src/features/app/lib/shownScopeOf.ts';
import { shownStructure } from '#src/features/app/lib/shownStructure.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type SceneParts = Pick<SceneInput, 'structure' | 'edges' | 'focus' | 'scene' | 'path'>;

type Drawing = { head: Graph; drawn: Graph; overlay?: ChangesOverlay };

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

function viewOf(
  drawing: Drawing,
  state: ViewState,
  layer: ActiveLayer | null,
  shown: Shown,
): SceneView {
  const { structure } = shown;
  const focused = sceneFocus(drawing.head, state, structure, headEdges(shown.edges, drawing.head));
  const scope = shownScopeOf(drawing.overlay, state, { focused, layer });
  const scene = layoutBoxes(shownStructure(structure, scope), shown.edges);
  const parts = { ...shown, focus: focused.focus, scene, path: focused.path };
  return {
    structure,
    focus: focused.focus,
    scene,
    model: modelOf(drawing, state, layer, parts),
    fit: fitTarget(scene, focused.focus, focusPrunes(scope)),
    focusPrunes: focusPrunes(scope),
  };
}

export function sceneView(
  head: Graph,
  state: ViewState,
  layer: ActiveLayer | null,
  overlay?: ChangesOverlay,
): SceneView {
  const drawn = overlay === undefined ? head : drawnGraph(head, overlay.ghosts);
  const structure = stateStructure(drawn, state);
  return viewOf({ head, drawn, ...(overlay === undefined ? {} : { overlay }) }, state, layer, {
    structure,
    edges: visibleEdges(drawn, structure),
  });
}
