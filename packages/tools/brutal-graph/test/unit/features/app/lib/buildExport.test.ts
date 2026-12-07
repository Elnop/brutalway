import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildExport } from '#src/features/app/lib/buildExport.ts';
import type { ExportFraming } from '#src/features/app/AppTypes.ts';
import { exportScene } from '#test/support/lib/exportScene.ts';
import { fakeDom } from '#test/support/lib/fakeDom.ts';
import { fakeSection } from '#test/support/lib/fakeSection.ts';

const CRUMBS = [
  { path: '', label: 'synthetic', current: false },
  { path: 'src', label: 'src', current: true },
];

function documentOf(framing: ExportFraming) {
  const { model, legend } = exportScene();
  const source = {
    section: fakeSection(),
    viewport: { w: 800, h: 600 },
    model,
    view: { zoom: 2, panX: -100, panY: -40 },
    legend,
  };
  return buildExport(fakeDom, { source, framing, crumbs: CRUMBS });
}

describe('buildExport', () => {
  it('titles the image with the project and the breadcrumb', () => {
    const exported = documentOf('view');
    assert.equal(exported.title, 'synthetic / src');
    assert.match(exported.svg, /<title>synthetic \/ src<\/title>/u);
  });

  it('frames what is seen when asked for the view', () => {
    const { frame } = documentOf('view');
    assert.deepEqual(frame.window, { x: 50, y: 20, w: 400, h: 300 });
    assert.equal(frame.width, 800);
  });

  it('frames the whole scene when asked for everything', () => {
    const { frame } = documentOf('all');
    assert.deepEqual(frame.window, { x: -14, y: -4, w: 438, h: 288 });
    assert.equal(frame.scale, 1);
  });

  it('draws the node and the legend entry it was given', () => {
    const { svg } = documentOf('all');
    assert.match(svg, />avery…<\/text>/u);
    assert.match(svg, />extérieur<\/text>/u);
  });
});
