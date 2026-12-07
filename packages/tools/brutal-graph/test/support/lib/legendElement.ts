import { fake } from '#test/support/lib/fakeDom.ts';
import type { FakeElement } from '#test/support/types/FakeDomTypes.ts';

function entryOf(swatch: FakeElement, width: number): FakeElement {
  return fake({
    tag: 'span',
    classes: ['bg-legend-entry'],
    box: { x: 0, y: 0, w: width, h: 16 },
    children: [swatch],
  });
}

export function legendElement(): FakeElement {
  const hidden = fake({
    tag: 'span',
    classes: ['bg-legend-swatch'],
    styles: { visibility: 'hidden' },
  });
  const shown = fake({
    tag: 'span',
    classes: ['bg-legend-swatch'],
    box: { x: 0, y: 0, w: 40, h: 12 },
    styles: { 'background-image': 'linear-gradient(90deg, rgb(255, 255, 255), rgb(234, 88, 12))' },
  });
  return fake({
    tag: 'div',
    classes: ['bg-legend'],
    styles: {
      'border-top-width': '2px',
      'border-top-style': 'solid',
      'box-shadow': 'rgb(20, 20, 20) 3px 3px 0px 0px',
    },
    children: [entryOf(hidden, 45), entryOf(shown, 105)],
  });
}
