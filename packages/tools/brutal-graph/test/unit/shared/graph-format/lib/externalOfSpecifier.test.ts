import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { externalOfSpecifier } from '#src/shared/graph-format/lib/externalOfSpecifier.ts';

describe('externalOfSpecifier', () => {
  it('keeps a plain package name', () => {
    assert.deepEqual(externalOfSpecifier('react', 'react'), { kind: 'package', name: 'react' });
  });

  it('keeps the scope and folds subpaths into the package', () => {
    assert.deepEqual(externalOfSpecifier('lodash', 'lodash/fp'), {
      kind: 'package',
      name: 'lodash',
    });
    assert.deepEqual(externalOfSpecifier('@scope/name', '@scope/name/deep/file.js'), {
      kind: 'package',
      name: '@scope/name',
    });
  });

  it('groups node: built-ins and bare built-in names under node:<name>', () => {
    const fs = { kind: 'builtin', name: 'node:fs' };
    assert.deepEqual(externalOfSpecifier('node:fs', 'node:fs'), fs);
    assert.deepEqual(externalOfSpecifier('fs', 'fs'), fs);
    assert.deepEqual(externalOfSpecifier('fs', 'fs/promises'), fs);
    assert.deepEqual(externalOfSpecifier('node:fs', 'node:fs/promises'), fs);
  });

  it('treats a node: name without a bare form as a built-in', () => {
    assert.deepEqual(externalOfSpecifier('node:test', 'node:test'), {
      kind: 'builtin',
      name: 'node:test',
    });
  });
});
