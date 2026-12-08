import { DRAG_THRESHOLD } from '#src/features/app/configs/AppConfig.ts';
import type { PointerInput, PointerLive } from '#src/features/app/AppTypes.ts';
import { draggedView } from '#src/features/app/lib/dragView.ts';
import { beginPinch, endPinch, movePinch } from '#src/features/app/lib/pinchGesture.ts';
import { showView } from '#src/features/app/lib/showView.ts';
import { suppressClick } from '#src/features/app/lib/suppressClick.ts';

type DivPointer = PointerInput;

function dragTo(live: PointerLive, event: DivPointer): void {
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
  live.manual = true;
  showView(live, draggedView(drag, { x: event.clientX, y: event.clientY }), null);
}

function release(live: PointerLive, event: DivPointer): void {
  live.pointers.delete(event.pointerId);
  if (live.pinch !== null) {
    if (live.pointers.size < 2) {
      endPinch(live);
    }
    return;
  }
  if (live.drag?.moved === true) {
    suppressClick(live);
    event.currentTarget.style.removeProperty('cursor');
    showView(live, live.view, 0);
  }
  live.drag = null;
}

function press(live: PointerLive, event: DivPointer): void {
  const { clientX: x, clientY: y, pointerId: pointer } = event;
  if (event.pointerType !== 'mouse') {
    live.pointers.set(pointer, { x, y });
  }
  if (live.pointers.size === 2 && live.pinch === null) {
    beginPinch(live, event.currentTarget);
  } else if (live.pointers.size < 2) {
    live.drag = { x, y, from: live.view, moved: false, pointer };
  }
}

function move(live: PointerLive, event: DivPointer): void {
  if (live.pointers.has(event.pointerId)) {
    live.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }
  if (live.pinch === null) {
    dragTo(live, event);
  } else {
    movePinch(live, event.currentTarget);
  }
}

export function pointerHandlers(live: PointerLive) {
  return {
    onPointerDown: (event: DivPointer) => {
      if (event.button === 0) {
        press(live, event);
      }
    },
    onPointerMove: (event: DivPointer) => move(live, event),
    onPointerUp: (event: DivPointer) => release(live, event),
    onPointerCancel: (event: DivPointer) => release(live, event),
    onClickCapture: (event: { stopPropagation: () => void }) => {
      if (live.dragged) {
        event.stopPropagation();
        live.dragged = false;
      }
    },
  };
}
