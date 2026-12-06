import type { Structure, ViewState } from '#src/features/app/AppTypes.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function stateStructureOf(graph: Graph, state: ViewState): Structure {
  return stateStructure(graph, state);
}
