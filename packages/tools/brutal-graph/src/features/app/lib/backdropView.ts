import {
  BACKDROP_LEFT_SHARE,
  FIT_MARGIN,
  ZOOM_RANGE,
} from '#src/features/app/configs/AppConfig.ts';
import type { Rect, Size, View } from '#src/features/app/AppTypes.ts';
import { fitView } from '#src/features/app/lib/fitView.ts';

export function backdropView(fit: Rect, size: Size): View {
  const insets = {
    top: FIT_MARGIN,
    bottom: FIT_MARGIN,
    left: size.w * BACKDROP_LEFT_SHARE,
    right: FIT_MARGIN,
  };
  return fitView(fit, size, insets, ZOOM_RANGE);
}
