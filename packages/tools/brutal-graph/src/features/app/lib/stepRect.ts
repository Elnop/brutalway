import { FIT_PAD } from '#src/features/app/configs/AppConfig.ts';
import type { Rect, SceneView, StepFocus } from '#src/features/app/AppTypes.ts';

export function stepRect(scene: SceneView, focus: StepFocus | null): Rect | null {
  const key = focus === null ? undefined : scene.structure.leafOf.get(focus.file);
  const rect = key === undefined ? undefined : scene.scene.byKey.get(key)?.rect;
  if (rect === undefined) {
    return null;
  }
  return {
    x: rect.x - FIT_PAD,
    y: rect.y - FIT_PAD,
    w: rect.w + 2 * FIT_PAD,
    h: rect.h + 2 * FIT_PAD,
  };
}
