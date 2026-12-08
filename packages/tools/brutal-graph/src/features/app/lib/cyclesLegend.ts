import { RING_EDGE_ENTRIES, ROLE_LABELS } from '#src/features/app/AppConfig.ts';
import type { CyclesModel, LegendEntry } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function cyclesLegend(graph: Graph, model: CyclesModel): LegendEntry[] {
  const drawn = model.cycles[model.index] ?? [];
  const present = new Set<string>(drawn.flatMap((file) => graph.files[file]?.role ?? []));
  const roles = Object.entries(ROLE_LABELS)
    .filter(([role]) => present.has(role))
    .map(([role, label]) => ({ label, swatch: `bg-role-${role}` }));
  return [...roles, ...RING_EDGE_ENTRIES];
}
