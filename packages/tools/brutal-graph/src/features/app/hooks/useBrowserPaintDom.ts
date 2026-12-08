import { useMemo } from 'react';
import type { PaintDom } from '#src/features/app/AppTypes.ts';
import { useBrowserColor } from '#src/features/app/hooks/useBrowserColor.ts';

function rectOf(rect: DOMRect): { x: number; y: number; w: number; h: number } {
  return { x: rect.left, y: rect.top, w: rect.width, h: rect.height };
}

function textRect(element: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
}

function measured(
  element: Element,
  property: 'offsetWidth' | 'clientWidth' | 'clientHeight',
): number {
  return element instanceof HTMLElement
    ? element[property]
    : element.getBoundingClientRect()[property === 'clientHeight' ? 'height' : 'width'];
}

export function useBrowserPaintDom(): PaintDom<Element> {
  const color = useBrowserColor();
  return useMemo(
    () => ({
      all: (root, selector) => Array.from(root.querySelectorAll(selector)),
      style: (element, property) => getComputedStyle(element).getPropertyValue(property),
      box: (element) => rectOf(element.getBoundingClientRect()),
      textBox: (element) => rectOf(textRect(element)),
      layoutWidth: (element) => measured(element, 'offsetWidth'),
      clipWidth: (element) => measured(element, 'clientWidth'),
      clipHeight: (element) => measured(element, 'clientHeight'),
      text: (element) => element.textContent ?? '',
      color,
      tag: (element) => element.tagName.toLowerCase(),
      attribute: (element, name) => element.getAttribute(name),
      children: (element) => Array.from(element.children),
    }),
    [color],
  );
}
