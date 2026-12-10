import assert from 'node:assert/strict';
import { existsSync, readdirSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { publishFolder } from '#src/features/binary/lib/publishFolder.ts';

let root = '';

function folderWith(path: string, file: string): string {
  mkdirSync(path, { recursive: true });
  writeFileSync(join(path, file), '');
  return path;
}

describe('publishFolder', () => {
  before(() => {
    root = mkdtempSync(join(tmpdir(), 'publish-folder-'));
  });
  after(() => rmSync(root, { recursive: true, force: true }));

  it('moves the work folder onto a missing target', () => {
    const work = folderWith(join(root, 'a-work'), 'gitleaks');
    const target = join(root, 'a');
    publishFolder(work, target, 'gitleaks');
    assert.equal(existsSync(join(target, 'gitleaks')), true);
    assert.equal(existsSync(work), false);
  });

  it('discards the work folder when another process already published a complete target', () => {
    const target = folderWith(join(root, 'b'), 'gitleaks');
    const work = folderWith(join(root, 'b-work'), 'gitleaks');
    publishFolder(work, target, 'gitleaks');
    assert.equal(existsSync(join(target, 'gitleaks')), true);
    assert.equal(existsSync(work), false);
  });

  it('replaces an incomplete target', () => {
    const target = folderWith(join(root, 'c'), 'partial');
    const work = folderWith(join(root, 'c-work'), 'gitleaks');
    publishFolder(work, target, 'gitleaks');
    assert.equal(existsSync(join(target, 'gitleaks')), true);
    assert.equal(existsSync(join(target, 'partial')), false);
  });

  it('leaves no stale folder behind after replacing an incomplete target', () => {
    const target = folderWith(join(root, 'd'), 'partial');
    publishFolder(folderWith(join(root, 'd-work'), 'gitleaks'), target, 'gitleaks');
    assert.deepEqual(
      readdirSync(root).filter((entry) => entry.startsWith('d-')),
      [],
    );
  });
});
