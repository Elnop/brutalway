import type { MoveAction, ViewState } from '#src/features/app/AppTypes.ts';
import { enteredState } from '#src/features/app/lib/enteredState.ts';
import { goState } from '#src/features/app/lib/goState.ts';
import { revealedState } from '#src/features/app/lib/revealedState.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function without(set: ReadonlySet<string>, path: string): Set<string> {
  return new Set([...set].filter((entry) => entry !== path));
}

export function movedState(graph: Graph, state: ViewState, action: MoveAction): ViewState {
  switch (action.type) {
    case 'go':
      return goState(state, action.cwd, action.select);
    case 'enter':
      return enteredState(graph, state, action.key);
    case 'expand':
      return {
        ...state,
        expanded: new Set([...state.expanded, action.path]),
        collapsed: without(state.collapsed, action.path),
      };
    case 'collapse':
      return {
        ...state,
        expanded: without(state.expanded, action.path),
        collapsed: new Set([...state.collapsed, action.path]),
      };
    case 'toggleTests':
      return { ...state, hideTests: !state.hideTests };
    case 'revealFile':
      return revealedState(graph, state, action.file);
  }
}
