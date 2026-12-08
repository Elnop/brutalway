import type { FindingKeyHandlers, HotEvent } from '#src/features/app/AppTypes.ts';

export function hotKeyHandlers(dispatch: (event: HotEvent) => void): FindingKeyHandlers {
  return {
    previous: () => dispatch({ type: 'step', by: -1 }),
    next: () => dispatch({ type: 'step', by: 1 }),
    clear: () => dispatch({ type: 'select', file: null }),
  };
}
