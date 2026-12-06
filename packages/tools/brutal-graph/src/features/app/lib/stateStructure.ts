import type { Overrides, Structure, ViewState } from '#src/features/app/AppTypes.ts';
import { buildStructure } from '#src/features/app/lib/buildStructure.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import { readableBudget } from '#src/features/app/lib/readableBudget.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function structureAt(
  graph: Graph,
  state: ViewState,
  cwd: string,
  overrides: Overrides,
): Structure {
  const scope = { cwd, hideTests: state.hideTests };
  const budget = state.frame === null ? {} : { budget: readableBudget(graph, scope, state.frame) };
  return buildStructure(graph, folderIndex(graph, state.hideTests), { cwd, overrides, ...budget });
}

export function stateStructure(graph: Graph, state: ViewState): Structure {
  return structureAt(graph, state, state.cwd, {
    expanded: state.expanded,
    collapsed: state.collapsed,
  });
}
