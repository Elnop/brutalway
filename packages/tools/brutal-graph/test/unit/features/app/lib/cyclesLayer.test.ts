import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cyclesLayer } from '#src/features/app/lib/cyclesLayer.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';

const WITH_CYCLE = cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'a.ts']]);
const WITHOUT_CYCLE = cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'b.ts']]);

describe('cyclesLayer', () => {
  it('is the cycles layer of the simple and changes views', () => {
    assert.equal(cyclesLayer.id, 'cycles');
    assert.equal(cyclesLayer.name, 'Cycles');
    assert.deepEqual(cyclesLayer.views, ['simple', 'changes']);
  });

  it('explains the cycle edges in the legend when the graph has cycles', () => {
    const entries = cyclesLayer.legend?.(layerContextOf(WITH_CYCLE)) ?? [];
    assert.equal(entries.length, 1);
    assert.equal(entries[0]?.swatch, 'bg-swatch-cycle');
    assert.match(entries[0]?.label ?? '', /cycle/u);
  });

  it('has no legend entry and no header figure without cycles', () => {
    const context = layerContextOf(WITHOUT_CYCLE);
    assert.deepEqual(cyclesLayer.legend?.(context), []);
    assert.deepEqual(cyclesLayer.header?.(context), []);
  });
});
