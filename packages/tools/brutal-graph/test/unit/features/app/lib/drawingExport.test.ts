import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EXPORT_MARGIN } from '#src/features/app/configs/AppConfig.ts';
import type { DrawingContent } from '#src/features/app/AppTypes.ts';
import { drawingExport } from '#src/features/app/lib/drawingExport.ts';
import { fake, fakeDom } from '#test/support/lib/fakeDom.ts';
import { legendElement } from '#test/support/lib/legendElement.ts';

const CONTENT: DrawingContent = {
  title: 'synthetic / cycle',
  naming: { project: 'synthetic', view: 'cycles', cwd: '' },
  legend: [{ label: 'extérieur', swatch: 'bg-swatch-ext' }],
};

function rootOf(viewBox: string) {
  const svg = fake({
    tag: 'svg',
    attributes: { viewBox },
    children: [fake({ tag: 'circle', attributes: { cx: '5', cy: '5', r: '2' } })],
  });
  const area = fake({
    tag: 'div',
    classes: ['bg-drawing'],
    styles: { 'background-color': 'rgb(251, 250, 247)' },
    children: [svg],
  });
  return fake({ tag: 'div', children: [area, legendElement()] });
}

describe('drawingExport', () => {
  it('frames the whole drawing with the export margin', () => {
    const exported = drawingExport(fakeDom, rootOf('0 0 600 400'), CONTENT);
    assert.deepEqual(exported?.frame.window, {
      x: -EXPORT_MARGIN,
      y: -EXPORT_MARGIN,
      w: 600 + 2 * EXPORT_MARGIN,
      h: 400 + 2 * EXPORT_MARGIN,
    });
  });

  it('carries the title and an inlined svg document', () => {
    const exported = drawingExport(fakeDom, rootOf('0 0 600 400'), CONTENT);
    assert.equal(exported?.title, CONTENT.title);
    assert.ok(exported?.svg.startsWith('<svg'));
    assert.match(exported?.svg ?? '', /<circle cx="5" cy="5" r="2"/u);
    assert.match(exported?.svg ?? '', /fill="rgb\(251, 250, 247\)"/u);
  });

  it('returns null without the drawing', () => {
    assert.equal(drawingExport(fakeDom, fake({ tag: 'div' }), CONTENT), null);
  });

  it('returns null when the view box is unreadable', () => {
    assert.equal(drawingExport(fakeDom, rootOf('nonsense'), CONTENT), null);
  });
});
