import type { UrlViewState, ViewState } from '#src/features/app/AppTypes.ts';
import { ancestorsOf } from '#src/features/app/lib/ancestorsOf.ts';
import { fileOfKey } from '#src/features/app/lib/fileOfKey.ts';
import { keepVisibleSelection } from '#src/features/app/lib/keepVisibleSelection.ts';
import { pathRevealed } from '#src/features/app/lib/pathRevealed.ts';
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
    return keepVisibleSelection(graph, { ...state, selected });
  }
  return selected.startsWith('d:') ? selectedFolder(graph, state, selected) : state;
}

function targetIsTest(graph: Graph, target: string | null): boolean {
  return graph.files[fileOfKey(target) ?? -1]?.role === 'test';
}

function urlSettings(graph: Graph, current: ViewState, url: UrlViewState): ViewState {
  return {
    ...current,
    depth: url.depth,
    hideTests: url.hideTests && !targetIsTest(graph, url.target),
    target: url.target,
    picking: false,
    showInfo: current.showInfo || url.target !== null,
    pathIndex: 0,
    stepFocus: null,
    previousFile: null,
    hideInactive: url.hideInactive,
    budget: url.budget,
    layer: url.layer,
    layerState: url.layerState,
    ext: url.ext,
    treeOpen: new Set(),
  };
}

export function linkState(graph: Graph, current: ViewState, url: UrlViewState): ViewState {
  const moved = goState(urlSettings(graph, current, url), url.cwd);
  return pathRevealed(
    graph,
    withSelection(
      graph,
      { ...moved, expanded: new Set(url.expanded), collapsed: new Set(url.collapsed) },
      url.selected,
    ),
  );
}
