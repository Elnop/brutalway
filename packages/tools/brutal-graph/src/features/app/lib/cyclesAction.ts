import type { CyclesEvent, CyclesState, ViewAction } from '#src/features/app/AppTypes.ts';

export function cyclesAction(action: ViewAction, state: CyclesState): CyclesEvent | null {
  return action.type === 'toggleTests' ? { type: 'tests', show: !state.showTests } : null;
}
