import type { Drag, Point, View } from '#src/features/app/AppTypes.ts';

export function draggedView(drag: Drag, point: Point): View {
  return {
    zoom: drag.from.zoom,
    panX: drag.from.panX + point.x - drag.x,
    panY: drag.from.panY + point.y - drag.y,
  };
}

export function rebasedDrag(drag: Drag, view: View, point: Point): Drag {
  return { ...drag, x: point.x, y: point.y, from: view };
}
