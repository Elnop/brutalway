import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { DocSource } from '@/features/docs/DocsTypes.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import { writePages } from '@/app/prerender/render/writePages.ts';

const SOURCE: DocSource = {
  key: 'brutalway',
  label: 'Brutalway docs',
  route: '/docs',
  repo: 'o/r',
  directory: '',
  files: [],
  moved: { 'docs/old.md': 'docs/a b.md' },
};

const CONTENT: SiteContent = {
  entries: [{ sourceKey: 'brutalway', path: 'docs/a b.md', title: 'A b' }],
  pages: [
    {
      sourceKey: 'brutalway',
      path: 'README.md',
      markdown: '# Home',
      title: 'Home',
      lastModified: undefined,
    },
    {
      sourceKey: 'brutalway',
      path: 'docs/a b.md',
      markdown: '# Spaced',
      title: 'Spaced',
      lastModified: undefined,
    },
  ],
  categories: [],
  sources: [SOURCE],
};

const ROUTES: SiteRoute[] = [
  { urlPath: '/', kind: 'landing' },
  { urlPath: '/graph/', kind: 'graph' },
  {
    urlPath: '/docs/brutalway/README/',
    kind: 'docs',
    sourceKey: 'brutalway',
    docPath: 'README.md',
  },
  {
    urlPath: '/docs/brutalway/docs/a%20b/',
    kind: 'docs',
    sourceKey: 'brutalway',
    docPath: 'docs/a b.md',
  },
];

const TEMPLATE =
  '<head><!--legacy-redirect--><!--head--></head><div id="root"><!--app--></div><!--page-data-->';

let directory = '';

afterEach(async () => {
  await rm(directory, { recursive: true, force: true });
});

describe('writePages', () => {
  it('writes the landing at the root and every route under its decoded path', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pages-'));
    await writePages(directory, ROUTES, CONTENT, TEMPLATE);
    const landing = await readFile(join(directory, 'index.html'), 'utf8');
    expect(landing).toContain('Every convention is a check.');
    const doc = await readFile(join(directory, 'docs/brutalway/docs/a b/index.html'), 'utf8');
    expect(doc).toMatch(/<h1[^>]*>Spaced<\/h1>/u);
    expect(doc).toContain('id="page-data"');
    expect(doc).toContain('<title>Spaced · Brutalway docs · brutalway</title>');
    expect(doc).toContain(
      '<link rel="canonical" href="https://brutalway.elnop.dev/docs/brutalway/docs/a%20b/" />',
    );
    expect(landing).toContain('<title>brutalway</title>');
    await expect(readFile(join(directory, 'graph/index.html'), 'utf8')).resolves.toContain('<form');
  });

  it('inlines the legacy redirect script in the landing only', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pages-'));
    await writePages(directory, ROUTES, CONTENT, TEMPLATE);
    const landing = await readFile(join(directory, 'index.html'), 'utf8');
    expect(landing).toContain('location.replace');
    expect(landing).toContain('#/docs/brutalway/docs/a b.md');
    const doc = await readFile(join(directory, 'docs/brutalway/docs/a b/index.html'), 'utf8');
    expect(doc).not.toContain('location.replace');
    const graph = await readFile(join(directory, 'graph/index.html'), 'utf8');
    expect(graph).not.toContain('location.replace');
  });

  it('writes a noindex 404 page', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pages-'));
    await writePages(directory, ROUTES, CONTENT, TEMPLATE);
    const notFound = await readFile(join(directory, '404.html'), 'utf8');
    expect(notFound).toContain('This page does not exist.');
    expect(notFound).toContain('<meta name="robots" content="noindex" />');
    expect(notFound).not.toContain('rel="canonical"');
    expect(notFound).not.toContain('location.replace');
    expect(notFound).not.toContain('id="page-data"');
  });

  it('writes redirect stubs for section roots and moved paths', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pages-'));
    await writePages(directory, ROUTES, CONTENT, TEMPLATE);
    const root = await readFile(join(directory, 'docs/index.html'), 'utf8');
    expect(root).toContain('http-equiv="refresh"');
    expect(root).toContain('url=/docs/brutalway/README/');
    const moved = await readFile(join(directory, 'docs/brutalway/docs/old/index.html'), 'utf8');
    expect(moved).toContain('url=/docs/brutalway/docs/a%20b/');
  });

  it('fails when a template placeholder is missing', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pages-'));
    await expect(
      writePages(directory, ROUTES, CONTENT, '<head><!--legacy-redirect--><!--head--></head>'),
    ).rejects.toThrow('<!--app-->');
  });
});
