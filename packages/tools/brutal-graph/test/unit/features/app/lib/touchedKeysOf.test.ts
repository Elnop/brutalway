import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { touchedKeysOf } from '#src/features/app/lib/touchedKeysOf.ts';
import { changesModelOf } from '#test/support/lib/changesModelOf.ts';

type Edges = Array<[string, string]>;

describe('touchedKeysOf', () => {
  it('keeps the added, removed and changed files and the ends of the changed imports', () => {
    const base = {
      paths: ['a.ts', 'b.ts', 'gone.ts', 'z.ts'],
      edges: [['gone.ts', 'a.ts']] as Edges,
    };
    const head = {
      paths: ['a.ts', 'b.ts', 'new.ts', 'z.ts'],
      edges: [['new.ts', 'b.ts']] as Edges,
    };
    const model = changesModelOf(base, head, ['a.ts']);
    assert.deepEqual([...touchedKeysOf(model)].toSorted(), ['f:0', 'f:1', 'f:2', 'f:4']);
  });

  it('adds every folder above a touched file', () => {
    const state = { paths: ['src/deep/a.ts', 'lib/b.ts'], edges: [] };
    const model = changesModelOf(state, state, ['src/deep/a.ts']);
    assert.deepEqual([...touchedKeysOf(model)].toSorted(), ['d:src', 'd:src/deep', 'f:0']);
  });

  it('keeps a renamed file under its new name', () => {
    const base = { paths: ['old/a.ts', 'b.ts'], edges: [] };
    const head = { paths: ['new/a.ts', 'b.ts'], edges: [] };
    const renames = [{ from: 'old/a.ts', to: 'new/a.ts' }];
    const model = changesModelOf(base, head, [], renames);
    assert.deepEqual([...touchedKeysOf(model)].toSorted(), ['d:new', 'f:0']);
  });
});
