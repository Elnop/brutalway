import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { onlyTestsChanged } from '#src/features/app/lib/onlyTestsChanged.ts';
import { changesModelOf } from '#test/support/lib/changesModelOf.ts';

const BASE = { paths: ['a.ts'], edges: [] };
const TESTS = {
  paths: ['a.ts', 'x.test.ts', 'y.test.ts'],
  edges: [['x.test.ts', 'y.test.ts']] as Array<[string, string]>,
};
const MIXED = {
  paths: ['a.ts', 'x.test.ts', 'b.ts'],
  edges: [['x.test.ts', 'b.ts']] as Array<[string, string]>,
};
const HIDING = { hideTests: true, hideInactive: true };

describe('onlyTestsChanged', () => {
  it('is true when every touched file is a test and the tests are hidden', () => {
    assert.equal(onlyTestsChanged(changesModelOf(BASE, TESTS, []), HIDING), true);
  });

  it('is false once the tests are shown or the unchanged files are shown', () => {
    const model = changesModelOf(BASE, TESTS, []);
    assert.equal(onlyTestsChanged(model, { ...HIDING, hideTests: false }), false);
    assert.equal(onlyTestsChanged(model, { ...HIDING, hideInactive: false }), false);
  });

  it('is false when a source file is touched too, or when nothing is', () => {
    assert.equal(onlyTestsChanged(changesModelOf(BASE, MIXED, []), HIDING), false);
    assert.equal(onlyTestsChanged(changesModelOf(BASE, BASE, []), HIDING), false);
  });
});
