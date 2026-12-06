import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { chooseTsconfig } from '#src/features/analysis/lib/chooseTsconfig.ts';
import { stubSourceFs } from '#test/support/lib/stubSourceFs.ts';

const WITH_PATHS = '{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }';
const REFERENCES_ONLY = '{ "files": [], "references": [{ "path": "./tsconfig.app.json" }] }';

describe('chooseTsconfig', () => {
  it('prefers a tsconfig.*.json with paths over a references-only tsconfig.json', async () => {
    const fs = stubSourceFs({
      'web/tsconfig.json': REFERENCES_ONLY,
      'web/tsconfig.node.json': '{ "compilerOptions": {} }',
      'web/tsconfig.app.json': WITH_PATHS,
    });
    assert.equal(await chooseTsconfig(fs, 'web'), 'web/tsconfig.app.json');
  });

  it('keeps tsconfig.json when it declares paths', async () => {
    const fs = stubSourceFs({ 'tsconfig.app.json': WITH_PATHS, 'tsconfig.json': WITH_PATHS });
    assert.equal(await chooseTsconfig(fs, ''), 'tsconfig.json');
  });

  it('counts paths inherited through extends', async () => {
    const fs = stubSourceFs({
      'base.json': WITH_PATHS,
      'web/tsconfig.json': '{ "extends": "../base.json" }',
      'web/tsconfig.app.json': WITH_PATHS,
    });
    assert.equal(await chooseTsconfig(fs, 'web'), 'web/tsconfig.json');
  });

  it('falls back on tsconfig.json without paths, and null without any tsconfig', async () => {
    assert.equal(
      await chooseTsconfig(stubSourceFs({ 'tsconfig.json': '{}' }), ''),
      'tsconfig.json',
    );
    assert.equal(await chooseTsconfig(stubSourceFs({ 'a.ts': '' }), ''), null);
  });
});
