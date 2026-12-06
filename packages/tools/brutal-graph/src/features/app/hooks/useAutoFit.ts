import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { FIT_INSETS, ZOOM_RANGE } from '#src/features/app/AppConfig.ts';
import type { LiveView, Rect } from '#src/features/app/AppTypes.ts';
import { fitView } from '#src/features/app/lib/fitView.ts';
import { showView } from '#src/features/app/lib/showView.ts';

type FitTarget = { fit: Rect; key: string };

type FitLive = LiveView & { viewport: RefObject<HTMLDivElement | null> };

export function useAutoFit(live: FitLive, target: FitTarget): void {
  const fitted = useRef<string | null>(null);
  const { fit, key } = target;
  useEffect(() => {
    const element = live.viewport.current;
    if (element === null || fitted.current === key) {
      return;
    }
    fitted.current = key;
    const size = { w: element.clientWidth, h: element.clientHeight };
    showView(live, fitView(fit, size, FIT_INSETS, ZOOM_RANGE), 0);
  }, [live, fit, key]);
}
