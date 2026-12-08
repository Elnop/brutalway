import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cyclesViewLink, hotViewLink, isSimpleView } from '#src/features/app/lib/viewLinks.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';

describe('viewLinks', () => {
  it('links the cycles view, adding tests only when they are shown', () => {
    assert.equal(cyclesViewLink(true), '#cycles');
    assert.equal(cyclesViewLink(false), '#cycles?tests=1');
  });

  it('links the hotspots view with the measure unless it is the default', () => {
    assert.equal(hotViewLink('in', true), '#hot');
    assert.equal(hotViewLink('out', true), '#hot?measure=out');
    assert.equal(hotViewLink('both', false), '#hot?measure=both&tests=1');
    assert.equal(hotViewLink('in', false), '#hot?tests=1');
  });

  it('recognises the simple view only', () => {
    const graph = cyclicGraph(['a.ts'], []);
    assert.equal(isSimpleView(layerContextOf(graph)), true);
    assert.equal(isSimpleView(layerContextOf(graph, {}, () => undefined, 'changes')), false);
  });
});
