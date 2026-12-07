import { fake } from '#test/support/lib/fakeDom.ts';
import { countElement, lineElement } from '#test/support/lib/fakeEdges.ts';
import { legendElement } from '#test/support/lib/legendElement.ts';
import { nodeElement } from '#test/support/lib/nodeElement.ts';
import type { FakeElement } from '#test/support/types/FakeDomTypes.ts';

function frameElements(): FakeElement[] {
  const caret = fake({ tag: 'button', classes: ['bg-caret'], text: '▾' });
  return [
    fake({ tag: 'button', classes: ['bg-box'] }),
    fake({ tag: 'button', classes: ['bg-box-head'] }),
    caret,
  ];
}

function viewportElement(): FakeElement {
  const edges = [
    lineElement('rgb(194, 65, 12)', '7px, 4px'),
    lineElement('rgb(138, 133, 122)', 'none'),
  ];
  const stage = fake({
    tag: 'div',
    classes: ['bg-stage'],
    styles: { transform: 'matrix(2, 0, 0, 2, -100, -40)' },
    children: [...frameElements(), nodeElement(), ...edges, countElement()],
  });
  return fake({
    tag: 'div',
    classes: ['bg-viewport'],
    box: { x: 0, y: 0, w: 800, h: 600 },
    styles: { 'background-color': 'rgb(251, 250, 247)' },
    children: [stage],
  });
}

export function fakeSection(): FakeElement {
  return fake({
    tag: 'section',
    classes: ['bg-graph'],
    styles: { 'background-color': 'rgb(255, 255, 255)', 'font-family': 'sans-serif' },
    children: [viewportElement(), legendElement()],
  });
}
