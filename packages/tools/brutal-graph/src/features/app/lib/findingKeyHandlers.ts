import type { FindingEvent, FindingKeyHandlers } from '#src/features/app/AppTypes.ts';

export function findingKeyHandlers(dispatch: (event: FindingEvent) => void): FindingKeyHandlers {
  return {
    previous: () => dispatch({ type: 'step', by: -1 }),
    next: () => dispatch({ type: 'step', by: 1 }),
    clear: () => dispatch({ type: 'select', file: null }),
  };
}
