import type { LayerDeclaration } from '#src/features/app/AppTypes.ts';

export function activeLayer(
  layers: LayerDeclaration[],
  view: string,
  id: string | null,
): LayerDeclaration | null {
  return layers.find((layer) => layer.id === id && layer.views.includes(view)) ?? null;
}
