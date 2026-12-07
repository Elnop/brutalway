import { useEffect, useRef } from 'react';
import type { Rect, SceneView, StepFocus } from '#src/features/app/AppTypes.ts';
import { stepRect } from '#src/features/app/lib/stepRect.ts';

export function useStepFocus(
  scene: SceneView,
  focus: StepFocus | null,
  fitTo: (rect: Rect) => void,
): void {
  const latest = useRef({ scene, fitTo });
  useEffect(() => {
    latest.current = { scene, fitTo };
  });
  useEffect(() => {
    const rect = stepRect(latest.current.scene, focus);
    if (rect !== null) {
      latest.current.fitTo(rect);
    }
  }, [focus]);
}
