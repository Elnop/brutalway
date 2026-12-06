import { createRef, useEffect, useMemo, useState } from 'react';
import type { MouseEvent, PointerEvent, RefObject } from 'react';
import { DRAG_THRESHOLD, WHEEL_COMMIT_MS, WHEEL_SPEED } from '#src/features/app/AppConfig.ts';
import type { Insets, LiveView, Rect, View } from '#src/features/app/AppTypes.ts';
import { useAutoFit } from '#src/features/app/hooks/useAutoFit.ts';
import { panControls } from '#src/features/app/lib/panControls.ts';
import { showView } from '#src/features/app/lib/showView.ts';
import { zoomAt } from '#src/features/app/lib/zoomAt.ts';

type Drag = { x: number; y: number; from: View; moved: boolean; pointer: number };

type Live = LiveView & {
  viewport: RefObject<HTMLDivElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  drag: Drag | null;
  dragged: boolean;
};

type DivPointer = PointerEvent<HTMLDivElement>;

const START_VIEW: View = { zoom: 1, panX: 0, panY: 0 };

function attachWheel(live: Live): () => void {
  const element = live.viewport.current;
  function zoomOnWheel(event: WheelEvent): void {
    event.preventDefault();
    const bounds = element?.getBoundingClientRect();
    const point = { x: event.clientX - (bounds?.left ?? 0), y: event.clientY - (bounds?.top ?? 0) };
    const zoom = live.view.zoom * Math.exp(-event.deltaY * WHEEL_SPEED);
    showView(live, zoomAt(live.view, point, zoom), WHEEL_COMMIT_MS);
  }
  element?.addEventListener('wheel', zoomOnWheel, { passive: false });
  return () => {
    element?.removeEventListener('wheel', zoomOnWheel);
    clearTimeout(live.timer);
  };
}

function dragTo(live: Live, event: DivPointer): void {
  const { drag } = live;
  if (drag === null || drag.pointer !== event.pointerId) {
    return;
  }
  const delta = { x: event.clientX - drag.x, y: event.clientY - drag.y };
  if (!drag.moved && Math.hypot(delta.x, delta.y) < DRAG_THRESHOLD) {
    return;
  }
  if (!drag.moved) {
    drag.moved = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.style.setProperty('cursor', 'grabbing');
  }
  const { panX, panY } = drag.from;
  showView(live, { zoom: live.view.zoom, panX: panX + delta.x, panY: panY + delta.y }, null);
}

function release(live: Live, event: DivPointer): void {
  if (live.drag?.moved === true) {
    live.dragged = true;
    setTimeout(() => {
      live.dragged = false;
    }, 0);
    event.currentTarget.style.removeProperty('cursor');
    showView(live, live.view, 0);
  }
  live.drag = null;
}

function pointerHandlers(live: Live) {
  return {
    onPointerDown: (event: DivPointer) => {
      if (event.button === 0) {
        const { clientX: x, clientY: y, pointerId: pointer } = event;
        live.drag = { x, y, from: live.view, moved: false, pointer };
      }
    },
    onPointerMove: (event: DivPointer) => dragTo(live, event),
    onPointerUp: (event: DivPointer) => release(live, event),
    onPointerCancel: (event: DivPointer) => release(live, event),
    onClickCapture: (event: MouseEvent<HTMLDivElement>) => {
      if (live.dragged) {
        event.stopPropagation();
        live.dragged = false;
      }
    },
  };
}

export function usePanZoom(fit: Rect, key: string, insets: Insets) {
  const [view, setView] = useState<View>(START_VIEW);
  const [live] = useState<Live>(() => ({
    view: START_VIEW,
    timer: undefined,
    setView,
    viewport: createRef<HTMLDivElement>(),
    stage: createRef<HTMLDivElement>(),
    drag: null,
    dragged: false,
  }));
  useEffect(() => attachWheel(live), [live]);
  const size = useAutoFit(live, { fit, key, insets });
  const handlers = useMemo(() => pointerHandlers(live), [live]);
  return {
    view,
    viewport: live.viewport,
    stage: live.stage,
    handlers,
    controls: panControls(live, size, insets),
  };
}
