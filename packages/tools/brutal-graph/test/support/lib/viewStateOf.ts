import type { ViewState } from '#src/features/app/AppTypes.ts';
import { initialViewState } from '#src/features/app/lib/viewReducer.ts';

export function viewStateOf(changes: Partial<ViewState> = {}): ViewState {
  return { ...initialViewState(), ...changes };
}
