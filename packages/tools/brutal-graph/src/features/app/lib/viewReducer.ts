import { DEFAULT_DEPTH } from '#src/features/app/configs/AppConfig.ts';
import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { displayState } from '#src/features/app/lib/displayState.ts';
import { externalsState } from '#src/features/app/lib/externalsState.ts';
import { interactionState } from '#src/features/app/lib/interactionState.ts';
import { budgetState } from '#src/features/app/lib/budgetState.ts';
import { pathState } from '#src/features/app/lib/pathState.ts';
import { pickedAction } from '#src/features/app/lib/pickedAction.ts';
import { settledPath } from '#src/features/app/lib/settledPath.ts';
import { linkState } from '#src/features/app/lib/linkState.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const NO_PATH = { target: null, picking: false, pathIndex: 0, previousFile: null, stepFocus: null };

export function initialViewState(): ViewState {
  return {
    cwd: '',
    selected: null,
    depth: DEFAULT_DEPTH,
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
    layer: null,
    layerState: {},
    ext: [],
    ...NO_PATH,
  };
}

function reduced(graph: Graph, state: ViewState, action: ViewAction): ViewState {
  if (
    action.type === 'pick' ||
    action.type === 'target' ||
    action.type === 'pathStep' ||
    action.type === 'pathReverse' ||
    action.type === 'pathFromPrevious' ||
    action.type === 'focusStep'
  ) {
    return pathState(graph, state, action);
  }
  if (action.type === 'budget') {
    return budgetState(graph, state, action.value);
  }
  if (action.type === 'link') {
    return linkState(graph, state, action.state);
  }
  if (action.type === 'externals') {
    return externalsState(graph, state, action.kinds);
  }
  if (action.type === 'layer' || action.type === 'layerState') {
    return displayState(state, action);
  }
  return interactionState(graph, state, action);
}

export function viewReducer(graph: Graph, state: ViewState, action: ViewAction): ViewState {
  return settledPath(graph, state, reduced(graph, state, pickedAction(state, action)));
}
