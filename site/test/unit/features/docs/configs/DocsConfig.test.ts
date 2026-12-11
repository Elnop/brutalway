import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DOC_SOURCES } from '@/features/docs/configs/DocsConfig.ts';

const PACKAGES_ROOT = join(import.meta.dirname, '../../../../../../packages');

function publicPackageFolders(): string[] {
  return readdirSync(PACKAGES_ROOT, { withFileTypes: true })
    .filter((group) => group.isDirectory())
    .flatMap((group) =>
      readdirSync(join(PACKAGES_ROOT, group.name), { withFileTypes: true })
        .filter((item) => item.isDirectory())
        .map((item) => `${group.name}/${item.name}`),
    )
    .filter((folder) => {
      const manifest = JSON.parse(
        readFileSync(join(PACKAGES_ROOT, folder, 'package.json'), 'utf8'),
      );
      return manifest.private !== true;
    })
    .toSorted();
}

describe('DOC_SOURCES', () => {
  it('documents every public package of packages/', () => {
    const packageDirectories = DOC_SOURCES.map((source) => source.directory)
      .filter((directory) => directory.split('/').length === 3 && directory.startsWith('packages/'))
      .map((directory) => directory.slice('packages/'.length))
      .toSorted();
    expect(packageDirectories).toStrictEqual(publicPackageFolders());
  });
});
