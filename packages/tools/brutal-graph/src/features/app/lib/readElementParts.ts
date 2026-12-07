import type { ElementFrame, IconPaint, PartPaint } from '#src/features/app/AppTypes.ts';
import { inkColor } from '#src/features/app/lib/paintColor.ts';
import { readBoxPaint } from '#src/features/app/lib/readBoxPaint.ts';

export function readPart<E>(frame: ElementFrame<E>, element: E): PartPaint {
  const box = frame.dom.box(element);
  return {
    ...readBoxPaint(frame.dom, element),
    dx: (box.x - frame.left) / frame.scale,
    dy: (box.y - frame.top) / frame.scale,
    w: box.w / frame.scale,
    h: box.h / frame.scale,
  };
}

export function readIcon<E>(frame: ElementFrame<E>): IconPaint | null {
  const [icon] = frame.dom.all(frame.element, 'svg');
  if (icon === undefined) {
    return null;
  }
  const box = frame.dom.box(icon);
  return {
    dx: (box.x - frame.left) / frame.scale,
    dy: (box.y - frame.top) / frame.scale,
    color: inkColor(frame.dom, frame.dom.style(icon, 'color')),
  };
}
