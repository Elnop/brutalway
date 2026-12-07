import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { DocSource } from '@/features/docs/DocsTypes.ts';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import { writeSiteFiles } from '@/app/prerender/outputs/writeSiteFiles.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

const SOURCE: DocSource = {
  key: 'brutalway',
  label: 'brutalway',
  route: '/docs',
  repo: 'o/r',
  directory: '',
  files: [],
  changelog: 'CHANGELOG.md',
};

function page(path: string, markdown: string) {
  return { sourceKey: 'brutalway', path, markdown, title: path, lastModified: undefined };
}

const CONTENT: SiteContent = {
  entries: [],
  pages: [
    page('README.md', '# Home & more\n\nIntro.'),
    page('docs/a b.md', '# Spaced\n\nBody.'),
    page('CHANGELOG.md', '# Changelog'),
  ],
  categories: [],
  sources: [SOURCE],
};

function docRoute(urlPath: string, docPath: string, canonicalPath?: string): SiteRoute {
  const route: SiteRoute = { urlPath, kind: 'docs', sourceKey: 'brutalway', docPath };
  return canonicalPath === undefined ? route : { ...route, canonicalPath };
}

const ROUTES: SiteRoute[] = [
  { urlPath: '/', kind: 'landing' },
  { urlPath: '/graph/', kind: 'graph' },
  docRoute('/docs/brutalway/README/', 'README.md'),
  docRoute('/docs/brutalway/docs/a%20b/', 'docs/a b.md'),
  docRoute('/docs/brutalway/CHANGELOG/', 'CHANGELOG.md'),
  docRoute('/docs/brutalway/twin/', 'README.md', '/docs/brutalway/README/'),
];

let directory = '';

afterEach(async () => {
  await rm(directory, { recursive: true, force: true });
});

async function written(file: string): Promise<string> {
  return readFile(join(directory, file), 'utf8');
}

describe('writeSiteFiles', () => {
  async function run(): Promise<void> {
    directory = await mkdtemp(join(tmpdir(), 'site-files-'));
    await writeSiteFiles(directory, CONTENT, ROUTES);
  }

  it('writes the four site files', async () => {
    await run();
    expect(await written('robots.txt')).toContain('Sitemap:');
    expect((await written('llms.txt')).startsWith('# brutalway')).toBe(true);
    expect(await written('llms-full.txt')).toContain('Intro.');
    expect(await written('sitemap.xml')).toContain('https://brutalway.elnop.dev/graph/');
  });

  it('lists a duplicate doc only at its canonical route', async () => {
    await run();
    expect(await written('sitemap.xml')).not.toContain('/twin/');
    expect(await written('llms.txt')).not.toContain('twin');
    expect((await written('llms-full.txt')).match(/Intro\./gu)).toHaveLength(1);
  });

  it('copies raw markdown byte for byte using the doc path', async () => {
    await run();
    expect(await written('docs/brutalway/README.md')).toBe('# Home & more\n\nIntro.');
    expect(await written('docs/brutalway/docs/a b.md')).toBe('# Spaced\n\nBody.');
    expect(existsSync(join(directory, 'docs/brutalway/twin.md'))).toBe(false);
  });

  it('keeps the changelog in the optional section', async () => {
    await run();
    const text = await written('llms.txt');
    expect(text.indexOf('CHANGELOG.md')).toBeGreaterThan(text.indexOf('## Optional'));
  });
});
