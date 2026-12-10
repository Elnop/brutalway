import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { readPackageNames } from '#src/features/test-mirror/lib/readPackageNames.ts';

describe('readPackageNames', () => {
  it('reads the four dependency groups and ignores the rest', () => {
    const file = join(mkdtempSync(join(tmpdir(), 'names-')), 'package.json');
    writeFileSync(
      file,
      JSON.stringify({
        name: 'app',
        scripts: { test: 'x' },
        dependencies: { a: '1' },
        devDependencies: { b: '1' },
        peerDependencies: { c: '1' },
        optionalDependencies: { '@d/e': '1' },
      }),
    );
    assert.deepEqual(readPackageNames(file).toSorted(), ['@d/e', 'a', 'b', 'c']);
  });

  it('a missing package.json lists no package', () => {
    assert.deepEqual(readPackageNames(join(tmpdir(), 'no-such-dir', 'package.json')), []);
  });
});
