import { describe, expect, it } from 'vitest';
import { DOC_SOURCES } from '@/features/docs/configs/DocsConfig.ts';
import { sourceEntries } from '@/features/docs/lib/sourceEntries.ts';

function sourceOf(key: string) {
  const source = DOC_SOURCES.find((candidate) => candidate.key === key);
  if (source === undefined) throw new Error(`No source ${key}`);
  return source;
}

function paths(key: string, folderPaths: string[]): string[] {
  return sourceEntries(sourceOf(key), folderPaths).map((entry) => entry.path);
}

describe('sourceEntries', () => {
  it('starts from the files the source names, with their titles', () => {
    expect(sourceEntries(sourceOf('vite'), [])).toStrictEqual([
      { sourceKey: 'vite', path: 'README.md', title: 'Overview' },
      { sourceKey: 'vite', path: 'CHANGELOG.md', title: 'Changelog' },
    ]);
  });

  it('places the pages of the docs folder in the source order', () => {
    expect(paths('vite', ['docs/architecture.md', 'docs/guides/setup.md'])).toStrictEqual([
      'README.md',
      'docs/guides/setup.md',
      'docs/architecture.md',
      'CHANGELOG.md',
    ]);
  });

  it('lists the roadmap of a source among its pages', () => {
    expect(paths('brutalway', [])).toContain('roadmap');
  });
});
