import { createRef, useEffect, useMemo, useState } from 'react';
import type { RefObject } from 'react';
import { WHEEL_COMMIT_MS, WHEEL_SPEED } from '#src/features/app/AppConfig.ts';
import type { PointerLive, Rect, View } from '#src/features/app/AppTypes.ts';
import { useAutoFit } from '#src/features/app/hooks/useAutoFit.ts';
import { rebasedDrag } from '#src/features/app/lib/dragView.ts';
import { panControls } from '#src/features/app/lib/panControls.ts';
import { pointerHandlers } from '#src/features/app/lib/pointerHandlers.ts';
import { showView } from '#src/features/app/lib/showView.ts';
import { zoomAt } from '#src/features/app/lib/zoomAt.ts';

type Live = PointerLive & {
  viewport: RefObject<HTMLDivElement | null>;
  stage: RefObject<HTMLDivElement | null>;
};

const START_VIEW: View = { zoom: 1, panX: 0, panY: 0 };

function attachWheel(live: Live): () => void {
  const element = live.viewport.current;
  function zoomOnWheel(event: WheelEvent): void {
    event.preventDefault();
    const bounds = element?.getBoundingClientRect();
    const point = { x: event.clientX - (bounds?.left ?? 0), y: event.clientY - (bounds?.top ?? 0) };
    const zoom = live.view.zoom * Math.exp(-event.deltaY * WHEEL_SPEED);
    live.manual = true;
    showView(live, zoomAt(live.view, point, zoom), WHEEL_COMMIT_MS);
    if (live.drag?.moved === true) {
      live.drag = rebasedDrag(live.drag, live.view, { x: event.clientX, y: event.clientY });
    }
  }
  element?.addEventListener('wheel', zoomOnWheel, { passive: false });
  return () => {
    element?.removeEventListener('wheel', zoomOnWheel);
    clearTimeout(live.timer);
  };
}

type FitLayout = { overlay: RefObject<HTMLDivElement | null>; floating: boolean };

export function usePanZoom(fit: Rect, key: string, layout: FitLayout) {
  const [view, setView] = useState<View>(START_VIEW);
  const [live] = useState<Live>(() => ({
    view: START_VIEW,
    timer: undefined,
    manual: false,
    setView,
    viewport: createRef<HTMLDivElement>(),
    stage: createRef<HTMLDivElement>(),
    drag: null,
    dragged: false,
    pointers: new Map(),
    pinch: null,
  }));
  useEffect(() => attachWheel(live), [live]);
  const frame = useAutoFit(live, { fit, key, ...layout });
  const handlers = useMemo(() => pointerHandlers(live), [live]);
  return {
    view,
    viewport: live.viewport,
    stage: live.stage,
    handlers,
    controls: panControls(live, frame.size, frame.insets),
  };
}
