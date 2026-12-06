import type { ViewState } from '#src/features/app/AppTypes.ts';

export function isFloating(state: ViewState): boolean {
  return !state.showTree || !state.showInfo;
}
