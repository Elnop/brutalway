import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { initialOpening } from '#src/features/app/lib/initialOpening.ts';
import { changesModelOf } from '#test/support/lib/changesModelOf.ts';

const BASE = {
  paths: ['src/a.ts', 'src/lib/b.ts', 'src/lib/deep/c.ts', 'docs/x.ts', 'other/y.ts'],
  edges: [['src/lib/b.ts', 'src/lib/deep/c.ts']] as Array<[string, string]>,
};
const HEAD = {
  paths: BASE.paths,
  edges: [
    ['src/lib/b.ts', 'src/lib/deep/c.ts'],
    ['src/a.ts', 'src/lib/b.ts'],
  ] as Array<[string, string]>,
};

describe('initialOpening', () => {
  it('opens the folders of the changed files and of their direct neighbours only', () => {
    const opening = initialOpening(changesModelOf(BASE, HEAD, []));
    assert.deepEqual(opening.expanded, ['src', 'src/lib', 'src/lib/deep']);
    assert.deepEqual(opening.collapsed, ['docs', 'other']);
  });

  it('collapses the unrelated folders next to the opened ones', () => {
    const head = {
      paths: [...BASE.paths, 'src/lib/deep/more/d.ts'],
      edges: [['src/a.ts', 'src/lib/b.ts']] as Array<[string, string]>,
    };
    const base = { paths: head.paths, edges: [] as Array<[string, string]> };
    const opening = initialOpening(changesModelOf(base, head, []));
    assert.deepEqual(opening.expanded, ['src', 'src/lib']);
    assert.deepEqual(opening.collapsed, ['docs', 'other', 'src/lib/deep']);
  });

  it('opens nothing below the root when only root files changed', () => {
    const base = { paths: ['a.ts', 'dir/b.ts'], edges: [] as Array<[string, string]> };
    const head = { paths: base.paths, edges: [['a.ts', 'a.ts']] as Array<[string, string]> };
    const opening = initialOpening(changesModelOf(base, head, []));
    assert.deepEqual(opening, { expanded: [], collapsed: ['dir'] });
  });
});
