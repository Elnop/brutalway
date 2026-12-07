import type { LayerOptions } from '#src/features/app/AppTypes.ts';
import { cycleOnlyEnabled, cycleOnlyRecord } from '#src/features/app/lib/cycleOnly.ts';

function enabledRecord(state: Record<string, string[]>): Record<string, string[]> {
  return cycleOnlyRecord(cycleOnlyEnabled(state));
}

export const cycleOptions: LayerOptions = {
  parse: (record) => ({ state: enabledRecord(record), ignored: [] }),
  serialize: enabledRecord,
};
