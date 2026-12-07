import { describe, expect, it } from 'vitest';
import type { DocSource } from '@/features/docs/DocsTypes.ts';
import type { ContentPage, SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';
import { docsPageDataOf } from '@/app/prerender/render/docsPageDataOf.ts';

const SOURCES: DocSource[] = [
  { key: 'a', label: 'a', route: '/docs', repo: 'o/r', directory: '', files: [] },
  { key: 'b', label: 'b', route: '/docs', repo: 'o/r', directory: '', files: [] },
  { key: 'c', label: 'c', route: '/templates', repo: 'o/r', directory: '', files: [] },
];

function page(sourceKey: string, markdown: string): ContentPage {
  return { sourceKey, path: 'README.md', markdown, title: sourceKey, lastModified: undefined };
}

const CONTENT: SiteContent = {
  entries: SOURCES.map((source) => ({
    sourceKey: source.key,
    path: 'README.md',
    title: source.key,
  })),
  pages: [page('a', '# A'), page('b', '# B'), page('c', '# C')],
  categories: [],
  sources: SOURCES,
};

function route(sourceKey: string): SiteRoute {
  return { urlPath: '/x/', kind: 'docs', sourceKey, docPath: 'README.md' };
}

describe('docsPageDataOf', () => {
  it('ships the markdown of the page and the entries of every source on its route', () => {
    const data = docsPageDataOf(CONTENT, {
      urlPath: '/docs/a/README/',
      kind: 'docs',
      sourceKey: 'a',
      docPath: 'README.md',
    });
    expect(data?.markdown).toBe('# A');
    expect(data?.entries.map((entry) => entry.sourceKey)).toStrictEqual(['a', 'b']);
    expect(data?.categories).toStrictEqual([]);
  });

  it('gives no data to the landing and the graph', () => {
    expect(docsPageDataOf(CONTENT, { urlPath: '/', kind: 'landing' })).toBeUndefined();
    expect(docsPageDataOf(CONTENT, { urlPath: '/graph/', kind: 'graph' })).toBeUndefined();
  });

  it('ships the package categories on the packages routes only', () => {
    const categories = [{ title: 'T', slug: 't', depth: 2, packages: [], children: [] }];
    const packages: DocSource = {
      key: 'packages',
      label: 'p',
      route: '/packages',
      repo: 'o/r',
      directory: '',
      files: [],
    };
    const content: SiteContent = {
      entries: [],
      pages: [page('packages', '# P'), page('a', '# A')],
      categories,
      sources: [...SOURCES, packages],
    };
    expect(docsPageDataOf(content, route('packages'))?.categories).toStrictEqual(categories);
    expect(docsPageDataOf(content, route('a'))?.categories).toStrictEqual([]);
  });
});
