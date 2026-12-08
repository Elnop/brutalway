import { RING_EDGE_ENTRIES } from '#src/features/app/configs/AppConfig.ts';
import type { CyclesModel, LegendEntry } from '#src/features/app/AppTypes.ts';
import { roleLegend } from '#src/features/app/lib/roleLegend.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function cyclesLegend(graph: Graph, model: CyclesModel): LegendEntry[] {
  const drawn = model.cycles[model.index] ?? [];
  return [...roleLegend(graph, drawn), ...RING_EDGE_ENTRIES];
}
