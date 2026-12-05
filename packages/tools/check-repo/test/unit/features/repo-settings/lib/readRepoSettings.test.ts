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
});
