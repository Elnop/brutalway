import type { Overrides, Structure, ViewState } from '#src/features/app/AppTypes.ts';
import { buildStructure } from '#src/features/app/lib/buildStructure.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import { effectiveBudget } from '#src/features/app/lib/effectiveBudget.ts';
import { perStateMemo } from '#src/features/app/lib/perStateMemo.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function structureAt(
  graph: Graph,
  state: ViewState,
  cwd: string,
  overrides: Overrides,
): Structure {
  const budget = effectiveBudget(graph, state, cwd);
  return buildStructure(graph, folderIndex(graph, state.hideTests), {
    cwd,
    overrides,
    budget,
    deps: state.ext,
  });
}

function structureOfState(graph: Graph, state: ViewState): Structure {
  return structureAt(graph, state, state.cwd, {
    expanded: state.expanded,
    collapsed: state.collapsed,
  });
}

const memoized = perStateMemo<null>(structureOfState);

export function stateStructure(graph: Graph, state: ViewState): Structure {
  return memoized(graph, state, null);
}
