import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { exportSource } from '#src/features/app/lib/exportSource.ts';
import { exportScene } from '#test/support/lib/exportScene.ts';
import { fake, fakeDom } from '#test/support/lib/fakeDom.ts';
import { fakeSection } from '#test/support/lib/fakeSection.ts';

describe('exportSource', () => {
  it('finds the graph section and reads the live view and viewport size', () => {
    const { model, legend } = exportScene();
    const root = fake({ tag: 'div', children: [fakeSection()] });
    const source = exportSource(fakeDom, root, { model, legend });
    assert.deepEqual(source?.view, { zoom: 2, panX: -100, panY: -40 });
    assert.deepEqual(source?.viewport, { w: 800, h: 600 });
    assert.equal(source?.section, root.children[0]);
  });

  it('gives nothing when the graph is not on screen', () => {
    const { model, legend } = exportScene();
    assert.equal(exportSource(fakeDom, fake({ tag: 'div' }), { model, legend }), null);
  });
});
