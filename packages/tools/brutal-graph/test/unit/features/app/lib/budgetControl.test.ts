import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BUDGET } from '#src/features/app/configs/AppConfig.ts';
import { budgetControl } from '#src/features/app/lib/budgetControl.ts';
import { largeTree } from '#test/support/lib/largeTree.ts';
import { readableBudgetOf } from '#test/support/lib/readableBudgetOf.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const FRAME = { size: { w: 1200, h: 800 }, insets: { top: 24, bottom: 150, left: 24, right: 24 } };
const GRAPH = largeTree();

describe('budgetControl', () => {
  it('shows the computed budget of the folder in auto mode, with Auto pressed', () => {
    const control = budgetControl(GRAPH, viewStateOf({ frame: FRAME, cwd: 'pkg0' }));
    const computed = readableBudgetOf(GRAPH, 'pkg0', FRAME);
    assert.deepEqual(control, { auto: true, value: computed });
  });

  it('shows the default budget in auto mode before the stage is measured', () => {
    assert.deepEqual(budgetControl(GRAPH, viewStateOf()), { auto: true, value: BUDGET });
  });

  it('shows the chosen number in manual mode, with Auto released', () => {
    const control = budgetControl(GRAPH, viewStateOf({ frame: FRAME, budget: 140 }));
    assert.deepEqual(control, { auto: false, value: 140 });
  });
});
