import type { PaintDom, TextStyle } from '#src/features/app/AppTypes.ts';
import { inkColor } from '#src/features/app/lib/paintColor.ts';

export function readTextStyle<E>(dom: PaintDom<E>, element: E, colorProperty = 'color'): TextStyle {
  return {
    fill: inkColor(dom, dom.style(element, colorProperty)),
    size: Number.parseFloat(dom.style(element, 'font-size')),
    weight: dom.style(element, 'font-weight'),
    family: dom.style(element, 'font-family'),
    opacity: Number.parseFloat(dom.style(element, 'opacity')),
  };
}
