import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';

function changedOption(
  layerState: Record<string, string[]>,
  key: string,
  values: string[],
): Record<string, string[]> {
  const others = Object.entries(layerState).filter(([name]) => name !== key);
  return Object.fromEntries(values.length === 0 ? others : [...others, [key, values]]);
}

function switchedLayer(state: ViewState, id: string | null): ViewState {
  const kept = Object.entries(state.layerState).filter(
    ([key]) => state.layer === null || !key.startsWith(`${state.layer}.`),
  );
  return { ...state, layer: id, layerState: Object.fromEntries(kept) };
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
      return action.id === state.layer ? state : switchedLayer(state, action.id);
    case 'layerState':
      return {
        ...state,
        selected: action.clearSelection === true ? null : state.selected,
        layerState: changedOption(state.layerState, action.key, action.values),
      };
  }
}
