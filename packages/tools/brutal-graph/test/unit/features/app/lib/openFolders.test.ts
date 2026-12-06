import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { BudgetWalk, FolderEntry, FolderIndex } from '#src/features/app/AppTypes.ts';
import { openFolders } from '#src/features/app/lib/openFolders.ts';

function dir(files: number, dirs: string[]): FolderEntry {
  return {
    files: Array.from({ length: files }, (_, id) => id),
    dirs,
    totalFiles: files,
    totalDirs: dirs.length,
  };
}

const INDEX: FolderIndex = {
  dirOf: [],
  dirs: new Map([
    ['', dir(0, ['tools', 'backend', 'mobile'])],
    ['tools', dir(0, ['tools/guardrails'])],
    ['tools/guardrails', dir(1, [])],
    ['backend', dir(4, ['backend/src'])],
    ['backend/src', dir(3, [])],
    ['mobile', dir(10, [])],
  ]),
};

function opened(expanded: string[], collapsed: string[], budget: number): string[] {
  const walk: BudgetWalk = {
    index: INDEX,
    overrides: { expanded: new Set(expanded), collapsed: new Set(collapsed) },
    budget,
    open: new Set(),
    leaves: 0,
  };
  return [...openFolders(walk, '').open].toSorted((left, right) => left.localeCompare(right));
}

describe('openFolders', () => {
  it('opens none of a level when the whole level does not fit', () => {
    assert.deepEqual(opened([], [], 10), ['']);
  });

  it('opens the whole level when it fits and stops when the next does not', () => {
    assert.deepEqual(opened([], [], 16), ['', 'backend', 'mobile', 'tools']);
  });

  it('opens everything when the budget is large', () => {
    assert.deepEqual(opened([], [], 100), [
      '',
      'backend',
      'backend/src',
      'mobile',
      'tools',
      'tools/guardrails',
    ]);
  });

  it('still opens an explicit expansion deep below the stop', () => {
    assert.deepEqual(opened(['tools/guardrails'], [], 16), [
      '',
      'backend',
      'mobile',
      'tools',
      'tools/guardrails',
    ]);
  });

  it('does not stop deeper levels when the user collapsed a folder', () => {
    assert.deepEqual(opened([], ['mobile'], 30), [
      '',
      'backend',
      'backend/src',
      'tools',
      'tools/guardrails',
    ]);
  });
});
