import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readScenePaints } from '#src/features/app/lib/readScenePaints.ts';
import { exportScene } from '#test/support/lib/exportScene.ts';
import { fakeDom } from '#test/support/lib/fakeDom.ts';
import { fakeSection } from '#test/support/lib/fakeSection.ts';

function paints() {
  return readScenePaints(fakeDom, fakeSection(), exportScene().model);
}

describe('readScenePaints', () => {
  it('reads the box paint of a node and undoes the zoom', () => {
    const [node] = paints().nodes;
    assert.equal(node?.w, 140);
    assert.equal(node?.h, 30);
    assert.equal(node?.box.fill, 'rgb(207, 224, 247)');
    assert.equal(node?.box.stroke, 'rgb(20, 20, 20)');
    assert.equal(node?.box.dash, '6 4');
    assert.equal(node?.box.opacity, 0.22);
    assert.deepEqual(node?.box.shadow, { dx: 3, dy: 3, color: 'rgb(20, 20, 20)' });
  });

  it('places the texts relative to the element and truncates a clipped one', () => {
    const [node] = paints().nodes;
    const [label, count] = node?.texts ?? [];
    assert.equal(label?.dx, 10);
    assert.equal(label?.dy, 15);
    assert.equal(label?.text, 'avery…');
    assert.equal(count?.text, '5');
    assert.deepEqual(
      node?.parts.map((part) => [part.dx, part.dy, part.w, part.h]),
      [[80, 6, 20, 18]],
    );
  });

  it('pairs each edge with its own count', () => {
    const [counted, plain] = paints().edges;
    assert.equal(counted?.dash, '7 4');
    assert.equal(counted?.count?.halo, 'rgb(255, 255, 255)');
    assert.equal(counted?.count?.fill, 'rgb(154, 52, 18)');
    assert.equal(plain?.dash, null);
    assert.equal(plain?.count, null);
  });

  it('skips a hidden legend swatch and reads a gradient one', () => {
    const { swatches, frame } = paints().legend;
    assert.equal(swatches[0], null);
    assert.deepEqual(swatches[1]?.box.gradient, ['rgb(255, 255, 255)', 'rgb(234, 88, 12)']);
    assert.equal(swatches[1]?.w, 40);
    assert.equal(frame.shadow, null);
  });

  it('reads the theme colors', () => {
    assert.deepEqual(paints().theme, {
      canvas: 'rgb(251, 250, 247)',
      chrome: 'rgb(255, 255, 255)',
      rule: 'rgb(20, 20, 20)',
      ink: 'rgb(20, 20, 20)',
      sansFamily: 'sans-serif',
    });
  });

  it('measures the legend labels from the page', () => {
    assert.deepEqual(paints().legend.labelWidths, [30, 60]);
  });

  it('fails clearly when the drawing and the model disagree', () => {
    const { model } = exportScene();
    const extra = { ...model, nodes: [...model.nodes, ...model.nodes] };
    assert.throws(() => readScenePaints(fakeDom, fakeSection(), extra), /out of sync/u);
  });
});
