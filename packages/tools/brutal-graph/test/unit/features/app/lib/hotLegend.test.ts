import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotLegend } from '#src/features/app/lib/hotLegend.ts';
import { hotContextOf } from '#test/support/lib/hotContextOf.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

describe('hotLegend', () => {
  it('explains the scale with its maximum, and the crossing counts when there are some', () => {
    const [scale, links] = hotLegend(hotContextOf({ collapsed: new Set(['app', 'lib', 'ui']) }));
    assert.equal(scale?.swatch, 'bg-swatch-hot');
    assert.match(scale?.label ?? '', /importé par/u);
    assert.match(scale?.label ?? '', /max 6/u);
    assert.equal(links?.swatch, 'bg-swatch-hot-link');
  });

  it('names the measure', () => {
    const context = hotContextOf({ layerState: { 'hot.measure': ['out'] } });
    assert.match(hotLegend(context)[0]?.label ?? '', /importe : faible → fort \(max 2\)/u);
  });

  it('has no crossing entry without collapsed folders, and no entry without imports', () => {
    assert.equal(hotLegend(hotContextOf()).length, 1);
    assert.deepEqual(hotLegend(layerContextOf(syntheticGraph(['a.ts'], []))), []);
  });
});
