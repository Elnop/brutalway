import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { ZOOM_RANGE } from '#src/features/app/AppConfig.ts';
import type { FitSnapshot, Insets, LiveView, Rect, Size } from '#src/features/app/AppTypes.ts';
import { useElementSize } from '#src/features/app/hooks/useElementSize.ts';
import { fitView } from '#src/features/app/lib/fitView.ts';
import { shouldFit } from '#src/features/app/lib/shouldFit.ts';
import { showView } from '#src/features/app/lib/showView.ts';

type FitTarget = { fit: Rect; key: string; insets: Insets };

type FitLive = LiveView & { viewport: RefObject<HTMLDivElement | null> };

export function useAutoFit(live: FitLive, target: FitTarget): Size {
  const fitted = useRef<FitSnapshot | null>(null);
  const size = useElementSize(live.viewport);
  const { fit, key, insets } = target;
  useEffect(() => {
    const snapshot = { key, size, insets };
    if (!shouldFit(fitted.current, snapshot)) {
      return;
    }
    fitted.current = snapshot;
    showView(live, fitView(fit, size, insets, ZOOM_RANGE), 0);
  }, [live, fit, key, size, insets]);
  return size;
}
