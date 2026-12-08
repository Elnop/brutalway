import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { ZOOM_RANGE } from '#src/features/app/configs/AppConfig.ts';
import type { FitSnapshot, Insets, LiveView, Rect, Size } from '#src/features/app/AppTypes.ts';
import { useElementSize } from '#src/features/app/hooks/useElementSize.ts';
import { fitInsets } from '#src/features/app/lib/fitInsets.ts';
import { fitSnapshot } from '#src/features/app/lib/fitSnapshot.ts';
import { fitView } from '#src/features/app/lib/fitView.ts';
import { shouldFit } from '#src/features/app/lib/shouldFit.ts';
import { showView } from '#src/features/app/lib/showView.ts';

type FitTarget = {
  fit: Rect;
  key: string;
  overlay: RefObject<HTMLDivElement | null>;
  floating: boolean;
};

type FitLive = LiveView & { viewport: RefObject<HTMLDivElement | null> };

type Frame = { size: Size; insets: Insets };

function fitNow(live: FitLive, target: FitTarget, fitted: { current: FitSnapshot | null }): void {
  const elements = { viewport: live.viewport.current, overlay: target.overlay.current };
  const snapshot = fitSnapshot(target.key, elements, target.floating);
  const due = shouldFit(fitted.current, snapshot, live.manual);
  if (snapshot.size.w > 0 && snapshot.size.h > 0) {
    fitted.current = snapshot;
  }
  if (due) {
    live.manual = false;
    showView(live, fitView(target.fit, snapshot.size, snapshot.insets, ZOOM_RANGE), 0);
  }
}

export function useAutoFit(live: FitLive, target: FitTarget): Frame {
  const fitted = useRef<FitSnapshot | null>(null);
  const size = useElementSize(live.viewport);
  const overlaySize = useElementSize(target.overlay);
  useLayoutEffect(() => fitNow(live, target, fitted));
  return { size, insets: fitInsets(overlaySize.h, target.floating) };
}
