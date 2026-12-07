import type { Overrides, Structure, ViewState } from '#src/features/app/AppTypes.ts';
import { buildStructure } from '#src/features/app/lib/buildStructure.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import { effectiveBudget } from '#src/features/app/lib/effectiveBudget.ts';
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

const known = new WeakMap<Graph, WeakMap<ViewState, Structure>>();

function structureOfState(graph: Graph, state: ViewState): Structure {
  return structureAt(graph, state, state.cwd, {
    expanded: state.expanded,
    collapsed: state.collapsed,
  });
}

export function stateStructure(graph: Graph, state: ViewState): Structure {
  const perState = known.get(graph) ?? new WeakMap<ViewState, Structure>();
  known.set(graph, perState);
  const cached = perState.get(state);
  if (cached !== undefined) {
    return cached;
  }
  const computed = structureOfState(graph, state);
  perState.set(state, computed);
  return computed;
}
