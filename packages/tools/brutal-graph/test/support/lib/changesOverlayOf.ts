import type { ChangesModel, ChangesOverlay } from '#src/features/app/AppTypes.ts';
import { changesOverlay } from '#src/features/app/lib/changesOverlay.ts';

export function changesOverlayOf(model: ChangesModel): ChangesOverlay {
  return changesOverlay(model);
}
