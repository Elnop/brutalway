import type { LegendEntry, Structure } from '#src/features/app/AppTypes.ts';
import { depOrder } from '#src/features/app/lib/depOrder.ts';
import { depSwatchOf } from '#src/features/app/lib/depSwatchOf.ts';

const LABELS: Record<string, string> = {
  'bg-swatch-dep-package': 'paquet npm',
  'bg-swatch-dep-builtin': 'module Node',
  'bg-swatch-dep-http': 'origine HTTP',
  'bg-swatch-dep-unknown': 'appel réseau sans cible',
};

export function depLegend(structure: Structure): LegendEntry[] {
  const swatches = structure.deps.toSorted(depOrder).map((dep) => depSwatchOf(dep.external));
  return [...new Set(swatches)].map((swatch) => ({ label: LABELS[swatch] ?? '', swatch }));
}
