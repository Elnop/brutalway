import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { exportsTarget } from '#src/features/analysis/lib/exportsTarget.ts';

describe('exportsTarget', () => {
  it('handles string, conditions and star patterns', () => {
    assert.equal(exportsTarget({ exports: './dist/index.js' }, '.'), './dist/index.js');
    assert.equal(exportsTarget({ exports: './dist/index.js' }, './other'), null);
    assert.equal(
      exportsTarget({ exports: { require: './r.cjs', import: './i.js' } }, '.'),
      './i.js',
    );
    assert.equal(
      exportsTarget({ exports: { '.': { types: './t.d.ts', default: './d.js' } } }, '.'),
      './d.js',
    );
    assert.equal(
      exportsTarget({ exports: { './utils/*': './dist/utils/*.js' } }, './utils/a/b'),
      './dist/utils/a/b.js',
    );
  });

  it('prefers the longest star prefix and the exact key', () => {
    const packageJson = {
      exports: {
        './*': './dist/*.js',
        './features/*': './dist/features/*/index.js',
        './features/special': './special.js',
      },
    };
    assert.equal(exportsTarget(packageJson, './features/x'), './dist/features/x/index.js');
    assert.equal(exportsTarget(packageJson, './features/special'), './special.js');
    assert.equal(exportsTarget(packageJson, './math'), './dist/math.js');
  });

  it('takes the first usable target of an array and the require condition last', () => {
    assert.equal(
      exportsTarget({ exports: { '.': [{ node: './n.js' }, './f.js'] } }, '.'),
      './f.js',
    );
    assert.equal(exportsTarget({ exports: { '.': { require: './r.cjs' } } }, '.'), './r.cjs');
  });

  it('returns null without exports, for an unknown subpath or a null target', () => {
    assert.equal(exportsTarget({ main: './index.js' }, '.'), null);
    assert.equal(exportsTarget({ exports: { './a': './a.js' } }, './b'), null);
    assert.equal(exportsTarget({ exports: { '.': null } }, '.'), null);
    assert.equal(exportsTarget({ exports: { '.': { browser: './b.js' } } }, '.'), null);
  });
});
