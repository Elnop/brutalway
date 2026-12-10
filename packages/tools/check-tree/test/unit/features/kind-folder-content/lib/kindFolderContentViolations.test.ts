import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import * as kindContent from '#src/features/kind-folder-content/lib/kindFolderContentViolations.ts';

function tree(files: string[]): string {
  const base = mkdtempSync(join(tmpdir(), 'kind-content-'));
  for (const file of files) {
    mkdirSync(dirname(join(base, file)), { recursive: true });
    writeFileSync(join(base, file), '');
  }
  return join(base, 'src');
}

const STYLES = 'A styles/ folder only holds stylesheets: move this file next to its code.';
const TYPES =
  'A types/ folder only holds XTypes.ts files: move this file or rename it after its domain.';
const CONFIGS = [
  'A configs/ folder only holds XConfig.ts files and their tests: ',
  'move this file next to its code, and JSX into a component.',
].join('');

function violation(path: string, message: string) {
  return { rule: 'kind-folder-content', path, message: `${path}: ${message}` };
}

describe('kindFolderContentViolations', () => {
  it('accepts stylesheets in styles/', () => {
    const root = tree(['src/features/a/styles/a.css', 'src/features/a/styles/b.css']);
    assert.deepEqual(kindContent.kindFolderContentViolations(root), []);
  });

  it('reports a module stylesheet and a script in styles/', () => {
    const root = tree(['src/features/a/styles/a.module.css', 'src/features/a/styles/a.ts']);
    assert.deepEqual(kindContent.kindFolderContentViolations(root), [
      violation('src/features/a/styles/a.module.css', STYLES),
      violation('src/features/a/styles/a.ts', STYLES),
    ]);
  });

  it('accepts XTypes.ts files in types/ and reports others', () => {
    const root = tree([
      'src/features/a/types/aTypes.ts',
      'src/features/a/types/bTypes.ts',
      'src/features/b/types/a.ts',
    ]);
    assert.deepEqual(kindContent.kindFolderContentViolations(root), [
      violation('src/features/b/types/a.ts', TYPES),
    ]);
  });

  it('accepts XConfig.ts files and their tests in configs/, and reports others', () => {
    const root = tree([
      'src/features/a/configs/aConfig.ts',
      'src/features/a/configs/aConfig.test.ts',
      'src/features/b/configs/aConfig.tsx',
    ]);
    assert.deepEqual(kindContent.kindFolderContentViolations(root), [
      violation('src/features/b/configs/aConfig.tsx', CONFIGS),
    ]);
  });

  it('also reads the test folder', () => {
    const root = tree([
      'test/unit/features/a/configs/aConfig.test.ts',
      'test/unit/features/a/types/helper.ts',
    ]);
    assert.deepEqual(kindContent.kindFolderContentViolations(root), [
      violation('test/unit/features/a/types/helper.ts', TYPES),
    ]);
  });

  it('checks a kind folder at any depth and ignores a folder named style', () => {
    const root = tree(['src/shared/features/x/lib/styles/a.ts', 'src/features/a/style/a.ts']);
    assert.deepEqual(kindContent.kindFolderContentViolations(root), [
      violation('src/shared/features/x/lib/styles/a.ts', STYLES),
    ]);
  });

  it('compares file names without their platform suffix', () => {
    const root = tree(['src/features/a/types/aTypes.native.ts']);
    assert.deepEqual(kindContent.kindFolderContentViolations(root, ['native', 'web']), []);
  });

  it('judges a file in a subfolder against the nearest kind folder above it', () => {
    const root = tree([
      'src/features/a/styles/foo/bar.ts',
      'src/features/a/styles/foo/bar.css',
      'src/features/a/types/x/helper.ts',
    ]);
    assert.deepEqual(kindContent.kindFolderContentViolations(root), [
      violation('src/features/a/styles/foo/bar.ts', STYLES),
      violation('src/features/a/types/x/helper.ts', TYPES),
    ]);
  });

  it('ignores a folder named like an inherited object property', () => {
    const root = tree(['src/features/a/constructor/a.ts']);
    assert.deepEqual(kindContent.kindFolderContentViolations(root), []);
  });
});
