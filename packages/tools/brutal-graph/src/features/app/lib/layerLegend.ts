import type { ActiveLayer, LegendEntry } from '#src/features/app/AppTypes.ts';

export function layerLegend(active: ActiveLayer | null): LegendEntry[] {
  return active?.layer.legend?.(active.context) ?? [];
}
