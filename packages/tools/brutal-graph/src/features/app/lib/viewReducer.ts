import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { keepVisibleSelection } from '#src/features/app/lib/keepVisibleSelection.ts';
import { movedState } from '#src/features/app/lib/movedState.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function toggled(set: ReadonlySet<string>, path: string): Set<string> {
  return set.has(path)
    ? new Set([...set].filter((entry) => entry !== path))
    : new Set([...set, path]);
}

export function initialViewState(): ViewState {
  return {
    cwd: '',
    selected: null,
    depth: 2,
    hideTests: true,
    hideInactive: false,
    expanded: new Set(),
    collapsed: new Set(),
    query: '',
    treeOpen: new Set(),
    showTree: true,
    showInfo: true,
  };
}

export function viewReducer(graph: Graph, state: ViewState, action: ViewAction): ViewState {
  switch (action.type) {
    case 'select':
      return action.key === state.selected ? state : { ...state, selected: action.key };
    case 'depth':
      return { ...state, depth: action.depth };
    case 'toggleInactive':
      return { ...state, hideInactive: !state.hideInactive };
    case 'query':
      return { ...state, query: action.text };
    case 'toggleTreeDir':
      return { ...state, treeOpen: toggled(state.treeOpen, action.path) };
    case 'panel':
      return action.side === 'tree'
        ? { ...state, showTree: action.open }
        : { ...state, showInfo: action.open };
    case 'go':
    case 'enter':
    case 'expand':
    case 'collapse':
    case 'toggleTests':
    case 'revealFile':
      return keepVisibleSelection(graph, movedState(graph, state, action));
  }
}
