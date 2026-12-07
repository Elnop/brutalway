import type { ActiveLayer, InfoList } from '#src/features/app/AppTypes.ts';

export function layerDetails(active: ActiveLayer | null): InfoList[] {
  return active?.layer.details?.(active.context) ?? [];
}
