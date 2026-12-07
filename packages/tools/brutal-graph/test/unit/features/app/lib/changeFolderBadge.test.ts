import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { changeFolderBadge } from '#src/features/app/lib/changeFolderBadge.ts';
import { changesModelOf } from '#test/support/lib/changesModelOf.ts';

const BASE = { paths: ['src/a.ts', 'src/lib/b.ts', 'docs/x.ts'], edges: [] };
const HEAD = {
  paths: BASE.paths,
  edges: [['src/a.ts', 'src/lib/b.ts']] as Array<[string, string]>,
};
const MODEL = changesModelOf(BASE, HEAD, []);

describe('changeFolderBadge', () => {
  it('counts the touched files inside a folder, in every ancestor', () => {
    assert.deepEqual(changeFolderBadge(MODEL, 'd:src'), {
      className: 'bg-badge-changes',
      text: '± 2',
    });
    assert.deepEqual(changeFolderBadge(MODEL, 'd:src/lib'), {
      className: 'bg-badge-changes',
      text: '± 1',
    });
    assert.deepEqual(changeFolderBadge(MODEL, 'd:'), {
      className: 'bg-badge-changes',
      text: '± 2',
    });
  });

  it('shows nothing on a folder where nothing changed, nor on a file', () => {
    assert.equal(changeFolderBadge(MODEL, 'd:docs'), null);
    assert.equal(changeFolderBadge(MODEL, 'f:0'), null);
  });
});
