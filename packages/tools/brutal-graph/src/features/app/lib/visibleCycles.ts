import type { LayerContext } from '#src/features/app/AppTypes.ts';
import { cycleGroups } from '#src/features/app/lib/cycleGroups.ts';

export function visibleCycles(context: LayerContext): number[][] {
  const { graph, state } = context;
  function isVisible(file: number): boolean {
    return !(state.hideTests && graph.files[file]?.role === 'test');
  }
  return cycleGroups(graph)
    .groups.map((group) => group.filter(isVisible))
    .filter((group) => group.length > 0);
}
