import type { ActiveLayer, LayerDeclaration } from '#src/features/app/AppTypes.ts';

type Texts = Pick<LayerDeclaration, 'legend' | 'header' | 'details'>;

export function composedTexts(overlay: ActiveLayer, active: ActiveLayer): Texts {
  const first = overlay.layer;
  const second = active.layer;
  return {
    legend: () => [
      ...(first.legend?.(overlay.context) ?? []),
      ...(second.legend?.(active.context) ?? []),
    ],
    header: () => [
      ...(first.header?.(overlay.context) ?? []),
      ...(second.header?.(active.context) ?? []),
    ],
    details: () => [
      ...(first.details?.(overlay.context) ?? []),
      ...(second.details?.(active.context) ?? []),
    ],
  };
}
