import { LAYERS } from '#src/features/app/configs/AppConfig.ts';
import type { LayerScope } from '#src/features/app/AppTypes.ts';

export function cyclesScope(view = 'simple'): LayerScope {
  return { view, layers: LAYERS };
}
