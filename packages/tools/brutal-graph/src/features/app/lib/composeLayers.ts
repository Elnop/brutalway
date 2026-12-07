import type { ActiveLayer, LayerDeclaration } from '#src/features/app/AppTypes.ts';
import { composedDecorations } from '#src/features/app/lib/composedDecorations.ts';
import { composedTexts } from '#src/features/app/lib/composedTexts.ts';

export function composeLayers(
  overlay: ActiveLayer | null,
  active: ActiveLayer | null,
): ActiveLayer | null {
  if (overlay === null || active === null) {
    return overlay ?? active;
  }
  const layer: LayerDeclaration = {
    ...active.layer,
    ...composedDecorations(overlay, active),
    ...composedTexts(overlay, active),
  };
  return { layer, context: active.context };
}
