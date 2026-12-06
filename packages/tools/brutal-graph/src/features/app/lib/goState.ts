import type { ItemKey, ViewState } from '#src/features/app/AppTypes.ts';
import { ancestorsOf } from '#src/features/app/lib/ancestorsOf.ts';

export function goState(state: ViewState, cwd: string, select?: ItemKey): ViewState {
  return {
    ...state,
    cwd,
    selected: select ?? null,
    expanded: new Set(),
    collapsed: new Set(),
    treeOpen: new Set([...state.treeOpen, ...ancestorsOf(cwd)]),
  };
}
