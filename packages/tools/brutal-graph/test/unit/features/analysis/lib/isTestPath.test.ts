import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isTestPath } from '#src/features/analysis/lib/isTestPath.ts';

describe('isTestPath', () => {
  it('detects test folders at any depth', () => {
    for (const folder of ['test', 'tests', '__tests__', 'e2e', 'spec']) {
      assert.equal(isTestPath(`${folder}/a.ts`), true);
      assert.equal(isTestPath(`src/${folder}/a.ts`), true);
    }
  });

  it('detects test and spec file names', () => {
    assert.equal(isTestPath('src/a.test.ts'), true);
    assert.equal(isTestPath('src/a.spec.tsx'), true);
  });

  it('keeps ordinary files and lookalike names out', () => {
    assert.equal(isTestPath('src/a.ts'), false);
    assert.equal(isTestPath('src/testing/a.ts'), false);
    assert.equal(isTestPath('src/test.ts'), false);
    assert.equal(isTestPath('src/contest.ts'), false);
  });
});
