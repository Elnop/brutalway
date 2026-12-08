import { LAYERS } from '#src/features/app/configs/AppConfig.ts';

export function layerIdsOf(view: string): string[] {
  return LAYERS.filter((layer) => layer.views.includes(view)).map((layer) => layer.id);
}
