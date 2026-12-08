import { ROLE_LABELS } from '#src/features/app/configs/AppConfig.ts';
import type { LegendEntry } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function roleLegend(graph: Graph, files: number[]): LegendEntry[] {
  const present = new Set<string>(files.flatMap((file) => graph.files[file]?.role ?? []));
  return Object.entries(ROLE_LABELS)
    .filter(([role]) => present.has(role))
    .map(([role, label]) => ({ label, swatch: `bg-role-${role}` }));
}
