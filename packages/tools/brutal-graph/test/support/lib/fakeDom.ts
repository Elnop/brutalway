import type { PaintDom } from '#src/features/app/AppTypes.ts';
import type { FakeElement, FakeInit } from '#test/support/types/FakeDomTypes.ts';

const DEFAULT_STYLES: Record<string, string> = {
  'background-color': 'rgba(0, 0, 0, 0)',
  'background-image': 'none',
  'border-top-width': '0px',
  'border-top-style': 'none',
  'border-top-color': 'rgb(20, 20, 20)',
  'box-shadow': 'none',
  opacity: '1',
  color: 'rgb(20, 20, 20)',
  'font-size': '12px',
  'font-weight': '400',
  'font-family': 'monospace',
  visibility: 'visible',
};

export function fake(init: FakeInit): FakeElement {
  const box = init.box ?? { x: 0, y: 0, w: 10, h: 10 };
  return {
    classes: [],
    attributes: {},
    text: '',
    box,
    textBox: box,
    layoutWidth: box.w,
    clipWidth: box.w,
    clipHeight: box.h,
    children: [],
    ...init,
    styles: { ...DEFAULT_STYLES, ...init.styles },
  };
}

function descendants(root: FakeElement): FakeElement[] {
  return root.children.flatMap((child) => [child, ...descendants(child)]);
}

function matches(element: FakeElement, selector: string): boolean {
  const compound = selector.split(/\s+/u).at(-1) ?? '';
  if (compound === '*') {
    return true;
  }
  if (compound.startsWith('.')) {
    return element.classes.includes(compound.slice(1));
  }
  return element.tag === compound;
}

export const fakeDom: PaintDom<FakeElement> = {
  all: (root, selector) => descendants(root).filter((element) => matches(element, selector)),
  style: (element, property) => element.styles[property] ?? '',
  box: (element) => element.box,
  textBox: (element) => element.textBox,
  layoutWidth: (element) => element.layoutWidth,
  clipWidth: (element) => element.clipWidth,
  clipHeight: (element) => element.clipHeight,
  text: (element) => element.text,
  color: (css) => (css === 'rgba(0, 0, 0, 0)' ? 'none' : css),
  tag: (element) => element.tag,
  attribute: (element, name) => element.attributes[name] ?? null,
  children: (element) => element.children,
};
