import { ROLE_LABELS } from '#src/features/app/AppConfig.ts';
import type { LegendEntry, Structure } from '#src/features/app/AppTypes.ts';
import { depLegend } from '#src/features/app/lib/depLegend.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const FOLDER_ENTRIES: LegendEntry[] = [
  { label: 'dossier ouvert (▾ pour replier)', swatch: 'bg-swatch-open' },
  { label: 'dossier replié ▸ (clic pour ouvrir)', swatch: 'bg-swatch-folded' },
  { label: 'extérieur', swatch: 'bg-swatch-ext' },
];

export function legendEntries(graph: Graph, structure: Structure): LegendEntry[] {
  const present = new Set<string>(
    [...structure.leafOf.keys()].flatMap((file) => graph.files[file]?.role ?? []),
  );
  return [
    ...FOLDER_ENTRIES,
    ...depLegend(structure),
    ...Object.entries(ROLE_LABELS)
      .filter(([role]) => present.has(role))
      .map(([role, label]) => ({ label, swatch: `bg-role-${role}` })),
  ];
}
