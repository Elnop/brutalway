import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ItemKey, SceneActions } from '#src/features/app/AppTypes.ts';
import { itemEvents } from '#src/features/app/lib/itemEvents.ts';

type Calls = { entered: ItemKey[]; selected: Array<ItemKey | null>; prevented: number };

function recording(): { calls: Calls; actions: SceneActions } {
  const calls: Calls = { entered: [], selected: [], prevented: 0 };
  const actions: SceneActions = {
    onSelect: (key) => calls.selected.push(key),
    onEnter: (key) => calls.entered.push(key),
    onExpand: () => undefined,
    onCollapse: () => undefined,
  };
  return { calls, actions };
}

function keyEvent(key: string, calls: Calls) {
  return {
    key,
    preventDefault: () => {
      calls.prevented += 1;
    },
    stopPropagation: () => undefined,
  };
}

describe('itemEvents', () => {
  it('enters a folder or a group on Enter instead of clicking it', () => {
    const { calls, actions } = recording();
    itemEvents('d:lib', actions).onKeyDown(keyEvent('Enter', calls));
    itemEvents('o:ext', actions).onKeyDown(keyEvent('Enter', calls));
    assert.deepEqual(calls.entered, ['d:lib', 'o:ext']);
    assert.equal(calls.prevented, 2);
  });

  it('leaves Enter on the current folder box to the button', () => {
    const { calls, actions } = recording();
    itemEvents('d:', actions, true).onKeyDown(keyEvent('Enter', calls));
    assert.deepEqual(calls.entered, []);
    assert.equal(calls.prevented, 0);
  });

  it('leaves Enter on a file and other keys to the button', () => {
    const { calls, actions } = recording();
    itemEvents('f:1', actions).onKeyDown(keyEvent('Enter', calls));
    itemEvents('d:lib', actions).onKeyDown(keyEvent(' ', calls));
    assert.deepEqual(calls.entered, []);
    assert.equal(calls.prevented, 0);
  });

  it('selects on click and enters on double-click', () => {
    const { calls, actions } = recording();
    const stoppable = { stopPropagation: () => undefined };
    itemEvents('d:lib', actions).onClick(stoppable);
    itemEvents('d:lib', actions).onDoubleClick(stoppable);
    assert.deepEqual(calls.selected, ['d:lib']);
    assert.deepEqual(calls.entered, ['d:lib']);
  });
});
