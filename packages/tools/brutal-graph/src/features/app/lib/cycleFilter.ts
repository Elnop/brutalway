import type { LayerContext } from '#src/features/app/AppTypes.ts';
import { cycleGroups } from '#src/features/app/lib/cycleGroups.ts';
import { cycleOnlyEnabled } from '#src/features/app/lib/cycleOnly.ts';

export function cycleFilter(context: LayerContext): ((file: number) => boolean) | null {
  const { groups, groupOf } = cycleGroups(context.graph);
  if (groups.length === 0 || !cycleOnlyEnabled(context.layerState)) {
    return null;
  }
  return (file) => groupOf.has(file);
}
