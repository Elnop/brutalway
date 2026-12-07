import { fake } from '#test/support/lib/fakeDom.ts';
import type { FakeElement } from '#test/support/types/FakeDomTypes.ts';

export function lineElement(stroke: string, dash: string): FakeElement {
  return fake({
    tag: 'line',
    classes: ['bg-edge'],
    styles: { stroke, 'stroke-width': '2px', 'stroke-dasharray': dash },
  });
}

export function countElement(): FakeElement {
  return fake({
    tag: 'text',
    classes: ['bg-edge-count'],
    text: '4',
    styles: { fill: 'rgb(154, 52, 18)', stroke: 'rgb(255, 255, 255)', 'stroke-width': '3px' },
  });
}
