import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import { DEFAULT_REPO_SETTINGS } from '#src/features/repo-settings/RepoSettingsConfig.ts';
import { readRepoSettings } from '#src/features/repo-settings/lib/readRepoSettings.ts';

const root = mkdtempSync(join(tmpdir(), 'check-repo-settings-'));
after(() => {
  rmSync(root, { recursive: true, force: true });
});

function manifest(name: string, content: unknown): string {
  const file = join(root, name);
  writeFileSync(file, JSON.stringify(content));
  return file;
}

describe('readRepoSettings', () => {
  it('gives the defaults for an absent file', () => {
    assert.deepEqual(readRepoSettings(join(root, 'absent.json')), DEFAULT_REPO_SETTINGS);
  });

  it('gives the defaults for an absent key', () => {
    assert.deepEqual(
      readRepoSettings(manifest('no-key.json', { name: 'x' })),
      DEFAULT_REPO_SETTINGS,
    );
  });

  it('replaces a default with the configured value', () => {
    const file = manifest('types.json', { 'check-repo': { dependencyTypes: ['devDependencies'] } });
    assert.deepEqual(readRepoSettings(file), {
      ...DEFAULT_REPO_SETTINGS,
      dependencyTypes: ['devDependencies'],
    });
  });

  it('throws on a wrong shape', () => {
    const file = manifest('wrong.json', { 'check-repo': { dependencyTypes: 'x' } });
    assert.throws(() => readRepoSettings(file), /holds a "check-repo" key of the wrong shape/u);
  });

  it('reads ignore and rejects an entry without a path', () => {
    const file = manifest('ignore.json', {
      'check-repo': { ignore: [{ path: 'package.json', dependency: 'a' }] },
    });
    assert.deepEqual(readRepoSettings(file).ignore, [{ path: 'package.json', dependency: 'a' }]);
    const wrong = manifest('ignore-wrong.json', {
      'check-repo': { ignore: [{ dependency: 'a' }] },
    });
    assert.throws(() => readRepoSettings(wrong), /holds a "check-repo" key of the wrong shape/u);
  });

  it('reads allowedSubfolders', () => {
    const file = manifest('subfolders.json', {
      'check-repo': { allowedSubfolders: { 'third-party': ['shadcn'] } },
    });
    assert.deepEqual(readRepoSettings(file).allowedSubfolders, { 'third-party': ['shadcn'] });
  });

  it('throws on allowedSubfolders that is not a map of lists', () => {
    const file = manifest('bad-subfolders.json', {
      'check-repo': { allowedSubfolders: { 'third-party': 'shadcn' } },
    });
    assert.throws(() => readRepoSettings(file), /wrong shape/u);
  });

  it('throws a message naming a file that is not valid JSON', () => {
    const file = join(root, 'broken.json');
    writeFileSync(file, '{');
    assert.throws(() => readRepoSettings(file), { message: `${file} is not valid JSON` });
  });

  it('throws on allowedSubfolders keys that are not plain root-relative folders', () => {
    for (const key of ['third-party/', './third-party', '/third-party']) {
      const file = manifest('bad-key.json', {
        'check-repo': { allowedSubfolders: { [key]: ['shadcn'] } },
      });
      assert.throws(() => readRepoSettings(file), /wrong shape/u);
    }
  });
});
