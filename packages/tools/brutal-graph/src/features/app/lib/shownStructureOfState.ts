import type { ItemKey, Structure, ViewState } from '#src/features/app/AppTypes.ts';
import { perStateMemo } from '#src/features/app/lib/perStateMemo.ts';
import { sceneFocus } from '#src/features/app/lib/sceneFocus.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';
import { withoutInactive } from '#src/features/app/lib/withoutInactive.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type ChangedKeys = ReadonlySet<ItemKey> | null;

function computeShown(graph: Graph, state: ViewState, touchedKeys: ChangedKeys): Structure {
  const structure = stateStructure(graph, state);
  if (!state.hideInactive) {
    return structure;
  }
  const { focus } = sceneFocus(graph, state, structure, visibleEdges(graph, structure));
  return withoutInactive(structure, focus, touchedKeys, state.selected);
}

const memoized = perStateMemo<ChangedKeys>(computeShown);

export function shownStructureOfState(
  graph: Graph,
  state: ViewState,
  touchedKeys: ChangedKeys,
): Structure {
  return memoized(graph, state, touchedKeys);
}
