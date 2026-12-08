import type { HotEvent, HotState, ViewAction } from '#src/features/app/AppTypes.ts';

export function hotAction(action: ViewAction, state: HotState): HotEvent | null {
  return action.type === 'toggleTests' ? { type: 'tests', show: !state.showTests } : null;
}
