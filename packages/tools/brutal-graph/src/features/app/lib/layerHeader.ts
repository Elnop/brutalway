import type { ActiveLayer, HeaderFigure } from '#src/features/app/AppTypes.ts';

export function layerHeader(active: ActiveLayer | null): HeaderFigure[] {
  return active?.layer.header?.(active.context) ?? [];
}
