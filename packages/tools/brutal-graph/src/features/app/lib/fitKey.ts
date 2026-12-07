import type { ViewState } from '#src/features/app/AppTypes.ts';

export function fitKey(state: ViewState): string {
  const focus = state.hideInactive ? [state.selected, state.depth] : [];
  return JSON.stringify([
    state.cwd,
    ...focus,
    state.hideInactive,
    state.hideTests,
    state.budget,
    state.ext,
    state.target,
    state.pathIndex,
    state.frame === null,
    [...state.expanded].toSorted(),
    [...state.collapsed].toSorted(),
  ]);
}
