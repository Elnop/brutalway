import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';

export function displayState(
  state: ViewState,
  action: Extract<ViewAction, { type: 'select' | 'depth' | 'toggleInactive' }>,
): ViewState {
  switch (action.type) {
    case 'select':
      return action.key === state.selected ? state : { ...state, selected: action.key };
    case 'depth':
      return { ...state, depth: action.depth };
    case 'toggleInactive':
      return { ...state, hideInactive: !state.hideInactive };
  }
}
