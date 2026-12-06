import type { ViewState } from '#src/features/app/AppTypes.ts';

export function fitKey(state: ViewState): string {
  return JSON.stringify([
    state.cwd,
    state.selected,
    state.depth,
    state.hideInactive,
    state.hideTests,
    [...state.expanded].toSorted(),
    [...state.collapsed].toSorted(),
  ]);
}
