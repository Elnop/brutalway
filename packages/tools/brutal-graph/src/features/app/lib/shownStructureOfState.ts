import type { Structure, ViewState } from '#src/features/app/AppTypes.ts';
import { filterInactive } from '#src/features/app/lib/filterInactive.ts';
import { perStateMemo } from '#src/features/app/lib/perStateMemo.ts';
import { sceneFocus } from '#src/features/app/lib/sceneFocus.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function computeShown(graph: Graph, state: ViewState): Structure {
  const structure = stateStructure(graph, state);
  if (!state.hideInactive) {
    return structure;
  }
  const { focus } = sceneFocus(graph, state, structure, visibleEdges(graph, structure));
  return filterInactive(structure, focus);
}

const memoized = perStateMemo(computeShown);

export function shownStructureOfState(graph: Graph, state: ViewState): Structure {
  return memoized(graph, state);
}
