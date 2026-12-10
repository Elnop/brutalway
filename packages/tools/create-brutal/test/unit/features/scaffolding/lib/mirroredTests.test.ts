import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { mirroredTests, movedTest } from '#src/features/scaffolding/lib/mirroredTests.ts';

function projectWith(files: string[]): string {
  const dir = mkdtempSync(join(tmpdir(), 'mirrored-tests-'));
  for (const file of files) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), '');
  }
  return dir;
}

describe('mirroredTests', () => {
  it('finds the unit and the integration test of a source file', () => {
    const dir = projectWith([
      'src/a/b.ts',
      'test/unit/a/b.test.ts',
      'test/integration/a/b.test.ts',
      'test/unit/a/c.test.ts',
    ]);
    assert.deepEqual(mirroredTests(dir, 'src/a/b.ts'), [
      'test/unit/a/b.test.ts',
      'test/integration/a/b.test.ts',
    ]);
  });

  it('finds the mirror folders of a source folder', () => {
    const dir = projectWith(['src/a/b.ts', 'test/integration/a/b.test.ts']);
    assert.deepEqual(mirroredTests(dir, 'src/a'), ['test/integration/a']);
  });

  it('finds nothing for a path outside src/', () => {
    const dir = projectWith(['vite.config.ts']);
    assert.deepEqual(mirroredTests(dir, 'vite.config.ts'), []);
  });
});

describe('movedTest', () => {
  it('keeps a test in its own folder when its source moves', () => {
    assert.equal(
      movedTest('test/integration/a/b.test.ts', 'src/a/b.ts', 'src/c/b.ts'),
      'test/integration/c/b.test.ts',
    );
    assert.equal(
      movedTest('test/unit/a/b.test.tsx', 'src/a/b.tsx', 'src/c/d.tsx'),
      'test/unit/c/d.test.tsx',
    );
  });

  it('moves nothing for a target outside src/', () => {
    assert.equal(movedTest('test/unit/a/b.test.ts', 'src/a/b.ts', 'lib/b.ts'), undefined);
  });
});
