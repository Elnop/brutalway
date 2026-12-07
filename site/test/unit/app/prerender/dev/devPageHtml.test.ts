import { describe, expect, it } from 'vitest';
import type { DocSource } from '@/features/docs/DocsTypes.ts';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import { devPageHtml } from '@/app/prerender/dev/devPageHtml.ts';

const SOURCE: DocSource = {
  key: 'brutalway',
  label: 'Brutalway docs',
  route: '/docs',
  repo: 'o/r',
  directory: '',
  files: [],
};

const CONTENT: SiteContent = {
  entries: [{ sourceKey: 'brutalway', path: 'docs/a b.md', title: 'A b' }],
  pages: [
    {
      sourceKey: 'brutalway',
      path: 'docs/a b.md',
      markdown: '# Spaced title',
      title: 'Spaced title',
      lastModified: undefined,
    },
  ],
  categories: [],
  sources: [SOURCE],
};

const TEMPLATE =
  '<head><!--legacy-redirect--><!--head--></head><div id="root"><!--app--></div><!--page-data-->';

describe('devPageHtml', () => {
  it('renders a docs page with its data', async () => {
    const html = await devPageHtml(CONTENT, TEMPLATE, '/docs/brutalway/docs/a%20b/');
    expect(html).toContain('Spaced title');
    expect(html).toContain('id="page-data"');
  });

  it('accepts a path without the trailing slash', async () => {
    const html = await devPageHtml(CONTENT, TEMPLATE, '/docs/brutalway/docs/a%20b');
    expect(html).toContain('id="page-data"');
  });

  it('leaves the landing, the graph and unknown paths to the client', async () => {
    expect(await devPageHtml(CONTENT, TEMPLATE, '/')).toBeUndefined();
    expect(await devPageHtml(CONTENT, TEMPLATE, '/graph/')).toBeUndefined();
    expect(await devPageHtml(CONTENT, TEMPLATE, '/docs/brutalway/nope/')).toBeUndefined();
  });
});
