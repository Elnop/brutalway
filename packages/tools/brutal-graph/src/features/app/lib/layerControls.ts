import type { ActiveLayer, LayerControl } from '#src/features/app/AppTypes.ts';

export function layerControls(active: ActiveLayer | null): LayerControl[] {
  return active?.layer.controls?.(active.context) ?? [];
}
