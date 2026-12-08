import { FIT_MARGIN, FIT_TOP_FLOATING, OVERLAY_GAP } from '#src/features/app/configs/AppConfig.ts';
import type { Insets } from '#src/features/app/AppTypes.ts';

export function fitInsets(overlayHeight: number, floating: boolean): Insets {
  return {
    top: floating ? FIT_TOP_FLOATING : FIT_MARGIN,
    bottom: overlayHeight + OVERLAY_GAP,
    left: FIT_MARGIN,
    right: FIT_MARGIN,
  };
}
