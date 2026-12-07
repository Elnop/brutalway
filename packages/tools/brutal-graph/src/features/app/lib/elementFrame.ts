import type { ElementFrame, PaintDom } from '#src/features/app/AppTypes.ts';

export function elementFrame<E>(dom: PaintDom<E>, element: E): ElementFrame<E> {
  const box = dom.box(element);
  const layout = dom.layoutWidth(element);
  return { dom, element, scale: layout > 0 ? box.w / layout : 1, left: box.x, top: box.y };
}
