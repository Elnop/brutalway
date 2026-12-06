import type { PanZoomControls, SceneView, View, ZoomState } from '#src/features/app/AppTypes.ts';
import { zoomPercent } from '#src/features/app/lib/zoomPercent.ts';

export function zoomState(
  scene: Pick<SceneView, 'focus' | 'fit' | 'scene'>,
  view: View,
  controls: PanZoomControls,
): ZoomState {
  return {
    percent: zoomPercent(view.zoom),
    refocus: scene.focus !== null,
    controls,
    focus: scene.fit,
    whole: { x: 0, y: 0, w: scene.scene.width, h: scene.scene.height },
  };
}
