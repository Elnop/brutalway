import type { UrlViewState, ViewState } from '#src/features/app/AppTypes.ts';
import { ancestorsOf } from '#src/features/app/lib/ancestorsOf.ts';
import { goState } from '#src/features/app/lib/goState.ts';
import { itemOf } from '#src/features/app/lib/itemOf.ts';
import { parentOf } from '#src/features/app/lib/parentOf.ts';
import { revealedState } from '#src/features/app/lib/revealedState.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function selectedFolder(graph: Graph, state: ViewState, key: string): ViewState {
  const path = key.slice(2);
  const opened = {
    ...state,
    treeOpen: new Set([...state.treeOpen, ...ancestorsOf(parentOf(path))]),
  };
  if (path === state.cwd || itemOf(stateStructure(graph, opened), key)) {
    return { ...opened, selected: key };
  }
  return goState(opened, parentOf(path), key);
}

function withSelection(graph: Graph, state: ViewState, selected: string | null): ViewState {
  if (selected === null) {
    return state;
  }
  if (selected.startsWith('f:')) {
    return revealedState(graph, state, Number(selected.slice(2)));
  }
  if (selected.startsWith('x:')) {
    return { ...state, selected };
  }
  return selected.startsWith('d:') ? selectedFolder(graph, state, selected) : state;
}

export function linkState(graph: Graph, current: ViewState, url: UrlViewState): ViewState {
  const settled: ViewState = {
    ...current,
    depth: url.depth,
    hideTests: url.hideTests,
    hideInactive: url.hideInactive,
    budget: url.budget,
    layer: url.layer,
    layerState: url.layerState,
    ext: url.ext,
    treeOpen: new Set(),
  };
  const moved = goState(settled, url.cwd);
  return withSelection(
    graph,
    { ...moved, expanded: new Set(url.expanded), collapsed: new Set(url.collapsed) },
    url.selected,
  );
}
