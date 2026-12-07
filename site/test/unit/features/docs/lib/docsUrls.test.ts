import { describe, expect, it } from 'vitest';
import { DOC_SOURCES } from '@/features/docs/configs/DocsConfig.ts';
import { docFilePath, docHref } from '@/features/docs/lib/docsUrls.ts';

function sourceOf(key: string) {
  const source = DOC_SOURCES.find((candidate) => candidate.key === key);
  if (source === undefined) throw new Error(`missing source ${key}`);
  return source;
}

describe('docHref', () => {
  it('drops the markdown extension and ends with a slash', () => {
    expect(docHref(sourceOf('vite'), 'docs/guides/x.md')).toBe('/templates/vite/docs/guides/x/');
    expect(docHref(sourceOf('vite'), 'CHANGELOG.md')).toBe('/templates/vite/CHANGELOG/');
  });

  it('encodes each segment and keeps the case', () => {
    expect(docHref(sourceOf('vite'), 'Docs/a b.md')).toBe('/templates/vite/Docs/a%20b/');
    expect(docHref(sourceOf('vite'), 'docs/Été.md')).toBe('/templates/vite/docs/%C3%89t%C3%A9/');
    expect(docHref(sourceOf('vite'), 'docs/100%.md')).toBe('/templates/vite/docs/100%25/');
  });

  it('keeps the roadmap segment', () => {
    expect(docHref(sourceOf('brutalway'), 'roadmap')).toBe('/docs/brutalway/roadmap/');
  });
});

describe('docFilePath', () => {
  it('restores the markdown extension', () => {
    expect(docFilePath(sourceOf('vite'), 'docs/guides/x')).toBe('docs/guides/x.md');
  });

  it('keeps the roadmap segment', () => {
    expect(docFilePath(sourceOf('brutalway'), 'roadmap')).toBe('roadmap');
  });
});
