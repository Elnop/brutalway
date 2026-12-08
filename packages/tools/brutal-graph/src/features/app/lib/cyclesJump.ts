import type { CyclesModel, CyclesState } from '#src/features/app/AppTypes.ts';
import { folderViewFragment } from '#src/features/app/lib/folderViewFragment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function cyclesJump(graph: Graph, state: CyclesState, model: CyclesModel): string | null {
  const file = state.selected ?? model.cycles[model.index]?.[0];
  return file === undefined ? null : folderViewFragment(graph, file, 'cycles', state.showTests);
}
