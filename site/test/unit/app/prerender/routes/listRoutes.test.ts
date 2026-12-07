import { describe, expect, it } from 'vitest';
import type { DocSource } from '@/features/docs/DocsTypes.ts';
import type { ContentPage, SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';
import { listRoutes } from '@/app/prerender/routes/listRoutes.ts';

const SOURCE: DocSource = {
  key: 'brutalway',
  label: 'brutalway',
  route: '/docs',
  repo: 'o/r',
  directory: '',
  files: [],
};

function page(path: string): ContentPage {
  return { sourceKey: 'brutalway', path, markdown: '', title: path, lastModified: undefined };
}

function contentOf(...paths: string[]): SiteContent {
  return { entries: [], pages: paths.map(page), categories: [], sources: [SOURCE] };
}

function canonicalOf(routes: SiteRoute[], url: string): string | undefined {
  return routes.find((route) => route.urlPath === url)?.canonicalPath;
}

describe('listRoutes', () => {
  it('lists the landing, the graph and one route per page', () => {
    const urls = listRoutes(contentOf('README.md')).map((route) => route.urlPath);
    expect(urls).toStrictEqual(['/', '/graph/', '/docs/brutalway/README/']);
  });

  it('encodes each segment and keeps the case', () => {
    const [, , route] = listRoutes(contentOf('docs/a b.md'));
    expect(route?.urlPath).toBe('/docs/brutalway/docs/a%20b/');
  });

  it('encodes uppercase, unicode and percent signs consistently', () => {
    const urls = listRoutes(contentOf('Docs/Été.md', 'docs/100%.md')).map((route) => route.urlPath);
    expect(urls).toStrictEqual([
      '/',
      '/graph/',
      '/docs/brutalway/Docs/%C3%89t%C3%A9/',
      '/docs/brutalway/docs/100%25/',
    ]);
  });

  it('keeps the raw file path in docPath', () => {
    const [, , route] = listRoutes(contentOf('docs/a b.md'));
    expect(route?.docPath).toBe('docs/a b.md');
  });

  it('throws when two pages share a URL', () => {
    expect(() => listRoutes(contentOf('a.md', 'a'))).toThrow('/docs/brutalway/a/');
  });

  it('points the docs route of a file served under /packages at the packages url', () => {
    const packages: DocSource = {
      ...SOURCE,
      key: 'tool',
      route: '/packages',
      directory: 'tools/x',
    };
    const content: SiteContent = {
      entries: [],
      pages: [
        { ...page('tools/x/README.md'), sourceKey: 'brutalway' },
        { ...page('README.md'), sourceKey: 'tool' },
        page('other.md'),
      ],
      categories: [],
      sources: [SOURCE, packages],
    };
    const routes = listRoutes(content);
    expect(canonicalOf(routes, '/docs/brutalway/tools/x/README/')).toBe('/packages/tool/README/');
    expect(canonicalOf(routes, '/packages/tool/README/')).toBeUndefined();
    expect(canonicalOf(routes, '/docs/brutalway/other/')).toBeUndefined();
  });

  it('keeps the first route canonical when no route is preferred', () => {
    const twin: DocSource = { ...SOURCE, key: 'twin' };
    const content: SiteContent = {
      entries: [],
      pages: [page('a.md'), { ...page('a.md'), sourceKey: 'twin' }],
      categories: [],
      sources: [SOURCE, twin],
    };
    const [, , first, second] = listRoutes(content);
    expect(first?.canonicalPath).toBeUndefined();
    expect(second?.canonicalPath).toBe('/docs/brutalway/a/');
  });
});
