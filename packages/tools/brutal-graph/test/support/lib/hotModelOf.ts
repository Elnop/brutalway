import type { HotModel, HotState } from '#src/features/app/AppTypes.ts';
import { hotModel } from '#src/features/app/lib/hotModel.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function hotModelOf(graph: Graph, state: HotState): HotModel {
  return hotModel(graph, state);
}
