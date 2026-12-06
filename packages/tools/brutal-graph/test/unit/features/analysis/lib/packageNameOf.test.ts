import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { packageNameOf } from '#src/features/analysis/lib/packageNameOf.ts';

describe('packageNameOf', () => {
  it('keeps the scope and drops the subpath', () => {
    assert.equal(packageNameOf('react'), 'react');
    assert.equal(packageNameOf('react-dom/client'), 'react-dom');
    assert.equal(packageNameOf('@acme/core'), '@acme/core');
    assert.equal(packageNameOf('@acme/core/math'), '@acme/core');
  });

  it('returns null for a subpath import, which is never a package', () => {
    for (const specifier of ['#src/a.ts', '#x', '#']) {
      assert.equal(packageNameOf(specifier), null, specifier);
    }
  });

  it('returns null for relative, absolute, empty or scope-only specifiers', () => {
    for (const specifier of ['./a', '../a', '.', '..', '/abs', '', '@acme', '@acme/']) {
      assert.equal(packageNameOf(specifier), null, specifier);
    }
  });
});
