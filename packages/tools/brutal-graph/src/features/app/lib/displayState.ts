import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';

function changedOption(
  layerState: Record<string, string[]>,
  key: string,
  values: string[],
): Record<string, string[]> {
  const others = Object.entries(layerState).filter(([name]) => name !== key);
  return Object.fromEntries(values.length === 0 ? others : [...others, [key, values]]);
}

export function displayState(
  state: ViewState,
  action: Extract<
    ViewAction,
    { type: 'select' | 'depth' | 'toggleInactive' | 'layer' | 'layerState' }
  >,
): ViewState {
  switch (action.type) {
    case 'select':
      return action.key === state.selected ? state : { ...state, selected: action.key };
    case 'depth':
      return { ...state, depth: action.depth };
    case 'toggleInactive':
      return { ...state, hideInactive: !state.hideInactive };
    case 'layer':
      return { ...state, layer: action.id };
    case 'layerState':
      return { ...state, layerState: changedOption(state.layerState, action.key, action.values) };
  }
}
