import { useMemo } from 'react';
import type { PaintDom } from '#src/features/app/AppTypes.ts';
import { pixelColor } from '#src/features/app/lib/pixelColor.ts';
import { plainColor } from '#src/features/app/lib/plainColor.ts';

function browserColor(css: string): string {
  const plain = plainColor(css);
  if (plain !== null) {
    return plain;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (context === null) {
    return css;
  }
  context.fillStyle = css;
  context.fillRect(0, 0, 1, 1);
  return pixelColor(context.getImageData(0, 0, 1, 1).data);
}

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
      color: browserColor,
    }),
    [],
  );
}
