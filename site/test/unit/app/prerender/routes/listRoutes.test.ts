import { describe, expect, it } from 'vitest';
import type { DocSource } from '@/features/docs/DocsTypes.ts';
import type { ContentPage, SiteContent } from '@/app/prerender/content/ContentTypes.ts';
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
});
