import { describe, expect, it } from 'vitest';
import { redirectStubs } from '@/app/prerender/legacy/redirectStubs.ts';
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

const TEMPLATES_ALL: DocSource = {
  key: 'all',
  label: 'templates',
  route: '/templates',
  repo: 'o/r',
  directory: 'templates',
  files: [],
};

const PACKAGES_INDEX_SOURCE: DocSource = {
  key: 'packages',
  label: 'packages',
  route: '/packages',
  repo: 'o/r',
  directory: 'packages',
  files: [],
};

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
    page('all', 'README.md'),
    page('packages', 'README.md'),
  ],
  categories: [],
  sources: [BRUTALWAY, TEMPLATES_ALL, VITE, PACKAGES_INDEX_SOURCE, CREATE_BRUTAL],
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
  docRoute('all', 'README.md', '/templates/all/README/'),
  docRoute('packages', 'README.md', '/packages/packages/README/'),
];

const STUBS = redirectStubs(CONTENT, ROUTES);

function stubAt(urlPath: string): string {
  const stub = STUBS.find((candidate) => candidate.urlPath === urlPath);
  if (stub === undefined) throw new Error(`No stub at ${urlPath}`);
  return stub.html;
}

describe('redirectStubs', () => {
  it('redirects a section root to its first page', () => {
    const html = stubAt('/docs/');
    expect(html).toContain('http-equiv="refresh"');
    expect(html).toContain('url=/docs/brutalway/README/');
    expect(html).toContain('noindex');
    expect(stubAt('/templates/')).toContain('url=/templates/all/README/');
    expect(stubAt('/packages/')).toContain('url=/packages/packages/README/');
  });

  it('fails when a section home page does not exist', () => {
    const withoutHomes = ROUTES.filter((route) => route.urlPath !== '/templates/all/README/');
    expect(() => redirectStubs(CONTENT, withoutHomes)).toThrow('/templates/all/README/');
  });

  it('redirects a source root to the first page of that source', () => {
    expect(stubAt('/docs/brutalway/')).toContain('url=/docs/brutalway/README/');
    expect(stubAt('/templates/vite/')).toContain('url=/templates/vite/README/');
    expect(stubAt('/packages/create-brutal/')).toContain('url=/packages/create-brutal/README/');
    expect(stubAt('/docs/brutalway/')).toContain('noindex');
  });

  it('redirects a moved path to the page it moved to', () => {
    expect(stubAt('/docs/brutalway/docs/intent/')).toContain(
      'url=/docs/brutalway/docs/concepts/intent/',
    );
    expect(stubAt('/docs/brutalway/docs/roadmap/')).toContain('url=/docs/brutalway/roadmap/');
    expect(stubAt('/templates/vite/docs/architecture/')).toContain(
      'url=/templates/vite/docs/concepts/architecture/',
    );
  });

  it('emits nothing for a moved path whose target does not exist', () => {
    expect(STUBS.some((stub) => stub.urlPath === '/docs/brutalway/docs/gone/')).toBe(false);
  });

  it('never shadows a real page', () => {
    const pageUrls = new Set(ROUTES.map((route) => route.urlPath));
    expect(STUBS.filter((stub) => pageUrls.has(stub.urlPath))).toStrictEqual([]);
  });
});
