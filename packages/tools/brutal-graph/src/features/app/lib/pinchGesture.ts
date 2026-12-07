import type { Pinch, PointerLive, Surface } from '#src/features/app/AppTypes.ts';
import { pinchDistance, pinchedView, pinchMidpoint } from '#src/features/app/lib/pinchView.ts';
import { showView } from '#src/features/app/lib/showView.ts';
import { suppressClick } from '#src/features/app/lib/suppressClick.ts';

function currentPinch(live: PointerLive, surface: Surface): Pick<Pinch, 'distance' | 'midpoint'> {
  const [first, second] = [...live.pointers.values()];
  if (first === undefined || second === undefined) {
    return { distance: 0, midpoint: { x: 0, y: 0 } };
  }
  const bounds = surface.getBoundingClientRect();
  const middle = pinchMidpoint(first, second);
  return {
    distance: pinchDistance(first, second),
    midpoint: { x: middle.x - bounds.left, y: middle.y - bounds.top },
  };
}

export function beginPinch(live: PointerLive, surface: Surface): void {
  live.drag = null;
  surface.style.removeProperty('cursor');
  live.manual = true;
  live.pinch = { ...currentPinch(live, surface), view: live.view };
  for (const pointer of live.pointers.keys()) {
    surface.setPointerCapture(pointer);
  }
}

export function movePinch(live: PointerLive, surface: Surface): void {
  if (live.pinch !== null && live.pointers.size === 2) {
    showView(live, pinchedView(live.pinch, currentPinch(live, surface)), null);
  }
}

export function endPinch(live: PointerLive): void {
  live.pinch = null;
  live.drag = null;
  suppressClick(live);
  showView(live, live.view, 0);
}
