import type { ActiveLayer, SceneView, ViewState } from '#src/features/app/AppTypes.ts';
import { filterInactive } from '#src/features/app/lib/filterInactive.ts';
import { fitTarget } from '#src/features/app/lib/fitTarget.ts';
import { layoutBoxes } from '#src/features/app/lib/layoutBoxes.ts';
import { reach } from '#src/features/app/lib/reach.ts';
import { sceneModel } from '#src/features/app/lib/sceneModel.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function sceneView(graph: Graph, state: ViewState, layer: ActiveLayer | null): SceneView {
  const structure = stateStructure(graph, state);
  const edges = visibleEdges(graph, structure);
  const focus =
    state.selected === null ? null : reach(edges, state.selected, structure, state.depth);
  const scene = layoutBoxes(
    state.hideInactive ? filterInactive(structure, focus) : structure,
    edges,
  );
  const model = sceneModel({
    graph,
    structure,
    edges,
    focus,
    scene,
    selected: state.selected,
    query: state.query,
    layer,
  });
  return { structure, focus, scene, model, fit: fitTarget(scene, focus, state.hideInactive) };
}
