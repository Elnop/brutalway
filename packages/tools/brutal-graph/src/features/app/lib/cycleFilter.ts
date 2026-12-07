import type { LayerContext } from '#src/features/app/AppTypes.ts';
import { cycleGroups } from '#src/features/app/lib/cycleGroups.ts';
import { cycleOnlyEnabled } from '#src/features/app/lib/cycleOnly.ts';
import { visibleCycles } from '#src/features/app/lib/visibleCycles.ts';

export function cycleFilter(context: LayerContext): ((file: number) => boolean) | null {
  if (visibleCycles(context).length === 0 || !cycleOnlyEnabled(context.layerState)) {
    return null;
  }
  const { groupOf } = cycleGroups(context.graph);
  return (file) => groupOf.has(file);
}
