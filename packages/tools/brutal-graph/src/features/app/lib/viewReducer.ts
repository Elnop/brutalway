import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { budgetState } from '#src/features/app/lib/budgetState.ts';
import { chromeState } from '#src/features/app/lib/chromeState.ts';
import { keepVisibleSelection } from '#src/features/app/lib/keepVisibleSelection.ts';
import { movedState } from '#src/features/app/lib/movedState.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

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
    exclusivePanels: false,
    showInfo: false,
    showSettings: false,
    frame: null,
    budget: null,
  };
}

export function viewReducer(graph: Graph, state: ViewState, action: ViewAction): ViewState {
  switch (action.type) {
    case 'select':
      return action.key === state.selected ? state : { ...state, selected: action.key };
    case 'query':
    case 'toggleTreeDir':
    case 'panel':
    case 'settings':
    case 'stage':
      return chromeState(state, action);
    case 'budget':
      return budgetState(graph, state, action.value);
    case 'depth':
      return { ...state, depth: action.depth };
    case 'toggleInactive':
      return { ...state, hideInactive: !state.hideInactive };
    case 'go':
    case 'enter':
    case 'expand':
    case 'collapse':
    case 'toggleTests':
    case 'revealFile':
      return keepVisibleSelection(graph, movedState(graph, state, action));
  }
}
