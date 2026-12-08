import { ZOOM_RANGE } from '#src/features/app/configs/AppConfig.ts';
import type { FitFrame, SceneView } from '#src/features/app/AppTypes.ts';
import { fitView } from '#src/features/app/lib/fitView.ts';

export function fitZoomOf(view: SceneView, frame: FitFrame): number {
  return fitView(view.fit, frame.size, frame.insets, ZOOM_RANGE).zoom;
}
