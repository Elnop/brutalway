import { describe, expect, it } from 'vitest';
import { legacyRedirectTable } from '@/app/prerender/legacy/legacyRedirectTable.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';
import type { DocSource } from '@/features/docs/DocsTypes.ts';
import type { ContentPage, SiteContent } from '@/app/prerender/content/ContentTypes.ts';

const BRUTALWAY: DocSource = {
  key: 'brutalway',
  label: 'brutalway',
  route: '/docs',
  repo: 'o/r',
  directory: '',
  files: [],
  moved: {
    'docs/intent.md': 'docs/concepts/intent.md',
    'docs/roadmap.md': 'roadmap',
    'docs/gone.md': 'docs/missing.md',
  },
  roadmap: 'roadmap',
};

const VITE: DocSource = {
  key: 'vite',
  label: 'template-vite',
  route: '/templates',
  repo: 'o/r',
  directory: 'templates/vite',
  files: [],
  moved: { 'docs/architecture.md': 'docs/concepts/architecture.md' },
};

const CREATE_BRUTAL: DocSource = {
  key: 'create-brutal',
  label: 'create-brutal',
  route: '/packages',
  repo: 'o/r',
  directory: 'packages/tools/create-brutal',
  files: [],
};

function page(sourceKey: string, path: string): ContentPage {
  return { sourceKey, path, markdown: '# T', title: 'T', lastModified: undefined };
}

const CONTENT: SiteContent = {
  entries: [],
  pages: [
    page('brutalway', 'README.md'),
    page('brutalway', 'docs/concepts/intent.md'),
    page('brutalway', 'docs/spaced file.md'),
    page('brutalway', 'roadmap'),
    page('brutalway', 'packages/tools/create-brutal/README.md'),
    page('vite', 'README.md'),
    page('vite', 'docs/concepts/architecture.md'),
    page('create-brutal', 'README.md'),
  ],
  categories: [],
  sources: [BRUTALWAY, VITE, CREATE_BRUTAL],
};

function docRoute(
  sourceKey: string,
  docPath: string,
  urlPath: string,
  canonicalPath?: string,
): SiteRoute {
  return {
    urlPath,
    kind: 'docs',
    sourceKey,
    docPath,
    ...(canonicalPath === undefined ? {} : { canonicalPath }),
  };
}

const ROUTES: SiteRoute[] = [
  { urlPath: '/', kind: 'landing' },
  { urlPath: '/graph/', kind: 'graph' },
  docRoute('brutalway', 'README.md', '/docs/brutalway/README/'),
  docRoute('brutalway', 'docs/concepts/intent.md', '/docs/brutalway/docs/concepts/intent/'),
  docRoute('brutalway', 'docs/spaced file.md', '/docs/brutalway/docs/spaced%20file/'),
  docRoute('brutalway', 'roadmap', '/docs/brutalway/roadmap/'),
  docRoute(
    'brutalway',
    'packages/tools/create-brutal/README.md',
    '/docs/brutalway/packages/tools/create-brutal/README/',
    '/packages/create-brutal/README/',
  ),
  docRoute('vite', 'README.md', '/templates/vite/README/'),
  docRoute('vite', 'docs/concepts/architecture.md', '/templates/vite/docs/concepts/architecture/'),
  docRoute('create-brutal', 'README.md', '/packages/create-brutal/README/'),
];

const TABLE = legacyRedirectTable(CONTENT, ROUTES);

describe('legacyRedirectTable', () => {
  it('maps every page by its legacy hash path, with the md extension', () => {
    expect(TABLE['#/docs/brutalway/README.md']).toBe('/docs/brutalway/README/');
    expect(TABLE['#/docs/brutalway/docs/spaced file.md']).toBe(
      '/docs/brutalway/docs/spaced%20file/',
    );
    expect(TABLE['#/templates/vite/README.md']).toBe('/templates/vite/README/');
  });

  it('maps the roadmap page without extension', () => {
    expect(TABLE['#/docs/brutalway/roadmap']).toBe('/docs/brutalway/roadmap/');
  });

  it('maps moved paths to the page they moved to', () => {
    expect(TABLE['#/docs/brutalway/docs/intent.md']).toBe('/docs/brutalway/docs/concepts/intent/');
    expect(TABLE['#/docs/brutalway/docs/roadmap.md']).toBe('/docs/brutalway/roadmap/');
    expect(TABLE['#/templates/vite/docs/architecture.md']).toBe(
      '/templates/vite/docs/concepts/architecture/',
    );
  });

  it('skips a moved path whose target page does not exist', () => {
    expect(TABLE['#/docs/brutalway/docs/gone.md']).toBeUndefined();
  });

  it('maps the old url of a duplicate page to its canonical url', () => {
    expect(TABLE['#/docs/brutalway/packages/tools/create-brutal/README.md']).toBe(
      '/packages/create-brutal/README/',
    );
    expect(TABLE['#/packages/create-brutal/README.md']).toBe('/packages/create-brutal/README/');
  });

  it('maps section roots and source roots to their first page', () => {
    expect(TABLE['#/docs']).toBe('/docs/brutalway/README/');
    expect(TABLE['#/docs/brutalway']).toBe('/docs/brutalway/README/');
    expect(TABLE['#/templates']).toBe('/templates/vite/README/');
    expect(TABLE['#/templates/vite']).toBe('/templates/vite/README/');
    expect(TABLE['#/packages']).toBe('/packages/create-brutal/README/');
    expect(TABLE['#/packages/create-brutal']).toBe('/packages/create-brutal/README/');
  });

  it('maps the graph', () => {
    expect(TABLE['#/graph']).toBe('/graph/');
  });

  it('does not map unknown paths', () => {
    expect(TABLE['#/foo']).toBeUndefined();
    expect(TABLE['#/docs/brutalway/nope.md']).toBeUndefined();
  });
});
