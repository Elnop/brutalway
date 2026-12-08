import type { HotModel, HotState } from '#src/features/app/AppTypes.ts';
import { folderViewFragment } from '#src/features/app/lib/folderViewFragment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function hotJump(graph: Graph, state: HotState, model: HotModel): string | null {
  const file = state.selected ?? model.centre;
  return file === null ? null : folderViewFragment(graph, file, 'hot', state.showTests);
}
