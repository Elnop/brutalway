import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CyclesState } from '#src/features/app/AppTypes.ts';
import { cyclesModel } from '#src/features/app/lib/cyclesModel.ts';
import { testOnly } from '#test/support/lib/focusGraph.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

const DEFAULT_STATE: CyclesState = { anchor: null, selected: null, showTests: false };

describe('cyclesModel', () => {
  it('lists the cycles largest first and starts on the first', () => {
    const model = cyclesModel(monorepoGraph(), DEFAULT_STATE);
    assert.equal(model.position, '1/2');
    assert.equal(model.rows[0]?.size, 3);
    assert.ok(model.rows[1]?.label.endsWith('↔ y.ts'));
    assert.equal(model.hiddenWithTests, 1);
    assert.equal(model.drawing?.nodes.length, 3);
  });

  it('follows the anchor to its cycle', () => {
    const model = cyclesModel(monorepoGraph(), { ...DEFAULT_STATE, anchor: 4 });
    assert.equal(model.position, '2/2');
    assert.equal(model.drawing?.nodes.length, 2);
  });

  it('falls back to the first cycle when the anchor left every cycle', () => {
    assert.equal(cyclesModel(monorepoGraph(), { ...DEFAULT_STATE, anchor: 5 }).index, 0);
  });

  it('counts the test-only cycle once tests are shown', () => {
    const model = cyclesModel(monorepoGraph(), { ...DEFAULT_STATE, showTests: true });
    assert.equal(model.position, '1/3');
    assert.equal(model.hiddenWithTests, 0);
  });

  it('has no drawing when only a test closes the cycle', () => {
    const model = cyclesModel(testOnly(), DEFAULT_STATE);
    assert.deepEqual(model.cycles, []);
    assert.equal(model.drawing, null);
    assert.equal(model.hiddenWithTests, 1);
  });
});
