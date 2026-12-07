import type {
  Focus,
  PathHighlight,
  Structure,
  ViewState,
  VisibleEdge,
} from '#src/features/app/AppTypes.ts';
import { pathFocus, pathHighlight } from '#src/features/app/lib/pathHighlight.ts';
import { reach } from '#src/features/app/lib/reach.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type SceneFocus = { focus: Focus | null; path: PathHighlight | null };

export function sceneFocus(
  graph: Graph,
  state: ViewState,
  structure: Structure,
  edges: VisibleEdge[],
): SceneFocus {
  const path = pathHighlight(graph, state, structure);
  const reached =
    state.selected === null ? null : reach(edges, state.selected, structure, state.depth);
  return { focus: pathFocus(reached, path), path };
}
