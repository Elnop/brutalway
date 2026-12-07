import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DocSource } from '@/features/docs/DocsTypes.ts';
import { listFolderDocs } from '@/app/prerender/content/listFolderDocs.ts';

function source(directory: string, folder: string | undefined): DocSource {
  const base = { key: 'k', label: 'k', route: '/docs', repo: 'o/r', directory, files: [] };
  return folder === undefined ? base : { ...base, folder };
}

function fixture(): string {
  const root = mkdtempSync(join(tmpdir(), 'folder-docs-'));
  mkdirSync(join(root, 'pkg/docs/guides'), { recursive: true });
  writeFileSync(join(root, 'pkg/docs/b.md'), '# b');
  writeFileSync(join(root, 'pkg/docs/a.md'), '# a');
  writeFileSync(join(root, 'pkg/docs/image.png'), '');
  writeFileSync(join(root, 'pkg/docs/guides/start.md'), '# start');
  return root;
}

describe('listFolderDocs', () => {
  it('lists the markdown files recursively, sorted, relative to the source', () => {
    expect(listFolderDocs(fixture(), source('pkg', 'docs'), () => true)).toStrictEqual([
      'docs/a.md',
      'docs/b.md',
      'docs/guides/start.md',
    ]);
  });

  it('ignores files that are not markdown', () => {
    expect(listFolderDocs(fixture(), source('pkg', 'docs'), () => true)).not.toContain(
      'docs/image.png',
    );
  });

  it('returns nothing when the source has no folder or the folder is absent', () => {
    expect(listFolderDocs(fixture(), source('pkg', undefined), () => true)).toStrictEqual([]);
    expect(listFolderDocs(fixture(), source('pkg', 'missing'), () => true)).toStrictEqual([]);
  });

  it('leaves out files that git does not track, by repository path', () => {
    expect(
      listFolderDocs(fixture(), source('pkg', 'docs'), (file) => file !== 'pkg/docs/b.md'),
    ).toStrictEqual(['docs/a.md', 'docs/guides/start.md']);
  });
});
