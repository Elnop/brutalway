import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { chromeState } from '#src/features/app/lib/chromeState.ts';
import { displayState } from '#src/features/app/lib/displayState.ts';
import { keepVisibleSelection } from '#src/features/app/lib/keepVisibleSelection.ts';
import { movedState } from '#src/features/app/lib/movedState.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function interactionState(
  graph: Graph,
  state: ViewState,
  action: Exclude<ViewAction, { type: 'budget' | 'link' | 'layer' | 'layerState' | 'externals' }>,
): ViewState {
  switch (action.type) {
    case 'select':
    case 'depth':
    case 'toggleInactive':
      return displayState(state, action);
    case 'query':
    case 'toggleTreeDir':
    case 'panel':
    case 'settings':
    case 'stage':
      return chromeState(state, action);
    case 'go':
    case 'enter':
    case 'expand':
    case 'collapse':
    case 'toggleTests':
    case 'revealFile':
      return keepVisibleSelection(graph, movedState(graph, state, action));
  }
}
