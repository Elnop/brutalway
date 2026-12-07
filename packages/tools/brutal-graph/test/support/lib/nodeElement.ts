import { fake } from '#test/support/lib/fakeDom.ts';
import type { FakeElement } from '#test/support/types/FakeDomTypes.ts';

const ZOOM = 2;

function zoomed(x: number, y: number, w: number, h: number) {
  return { x: x * ZOOM, y: y * ZOOM, w: w * ZOOM, h: h * ZOOM };
}

function labelElement(): FakeElement {
  return fake({
    tag: 'span',
    classes: ['bg-ellipsis'],
    text: 'averyveryverylongname.ts',
    box: zoomed(110, 58, 60, 14),
    textBox: zoomed(110, 58, 240, 14),
    clipWidth: 60,
    layoutWidth: 60,
  });
}

function badgeElement(): FakeElement {
  return fake({
    tag: 'span',
    classes: ['bg-node-badge'],
    text: '5',
    box: zoomed(180, 56, 20, 18),
    styles: {
      'background-color': 'rgb(255, 237, 213)',
      'border-top-width': '2px',
      'border-top-style': 'solid',
      'border-top-color': 'rgb(194, 65, 12)',
    },
  });
}

export function nodeElement(): FakeElement {
  return fake({
    tag: 'button',
    classes: ['bg-node'],
    box: zoomed(100, 50, 140, 30),
    layoutWidth: 140,
    styles: {
      'background-color': 'rgb(207, 224, 247)',
      'border-top-width': '2px',
      'border-top-style': 'dashed',
      'box-shadow': 'rgb(20, 20, 20) 3px 3px 0px 0px',
      opacity: '0.22',
    },
    children: [labelElement(), badgeElement()],
  });
}
