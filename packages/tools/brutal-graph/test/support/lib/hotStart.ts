import type { HotState } from '#src/features/app/AppTypes.ts';

export function hotStart(): HotState {
  return { file: null, measure: 'in', by: [], imp: [], selected: null, showTests: false };
}
