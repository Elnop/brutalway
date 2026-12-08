import { HOT_TEXTS, RING_EDGE_ENTRIES, ROLE_LABELS } from '#src/features/app/AppConfig.ts';
import type { HotModel, LegendEntry, SideBox } from '#src/features/app/AppTypes.ts';
import { hotDrawnFiles } from '#src/features/app/lib/hotDrawnFiles.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const WIDTH_ENTRY: LegendEntry = { label: HOT_TEXTS.edgeWidth, swatch: 'bg-swatch-hot-edge' };

function hasTypeLink(box: SideBox): boolean {
  if (box.kind === 'file') {
    return box.typeOnly;
  }
  return box.kind === 'open' ? box.children.some(hasTypeLink) : box.typeOnly > 0;
}

export function hotDrawingLegend(graph: Graph, model: HotModel): LegendEntry[] {
  const present = new Set<string>(
    hotDrawnFiles(model).flatMap((file) => graph.files[file]?.role ?? []),
  );
  const roles = Object.entries(ROLE_LABELS)
    .filter(([role]) => present.has(role))
    .map(([role, label]) => ({ label, swatch: `bg-role-${role}` }));
  const typed = [...model.left, ...model.right].some(hasTypeLink);
  return [...roles, WIDTH_ENTRY, ...(typed ? RING_EDGE_ENTRIES.slice(0, 1) : [])];
}
