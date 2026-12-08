import type { CyclesModel, CyclesState } from '#src/features/app/AppTypes.ts';
import { cyclesModel } from '#src/features/app/lib/cyclesModel.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function cyclesModelOf(graph: Graph, state: CyclesState): CyclesModel {
  return cyclesModel(graph, state);
}
