import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { listSourceFiles } from '#src/features/analysis/lib/listSourceFiles.ts';
import { stubSourceFs } from '#test/support/lib/stubSourceFs.ts';
import { fixtureFs } from '#test/support/lib/fixtureFs.ts';

describe('listSourceFiles', () => {
  it('skips dist and node_modules', async () => {
    const files = listSourceFiles(await fixtureFs());
    assert.ok(!files.includes('apps/web/dist/bundle.js'));
    const nested = stubSourceFs({ 'a/node_modules/x/i.js': '', 'a/b.ts': '' });
    assert.deepEqual(listSourceFiles(nested), ['a/b.ts']);
  });

  it('keeps css and cjs', async () => {
    const files = listSourceFiles(await fixtureFs());
    assert.ok(files.includes('apps/web/src/styles/app.css'));
    assert.ok(files.includes('apps/web/legacy.cjs'));
  });

  it('drops files without a source extension', () => {
    const fs = stubSourceFs({ 'readme.md': '', 'package.json': '', 'a.ts': '' });
    assert.deepEqual(listSourceFiles(fs), ['a.ts']);
  });
});
