import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DocSource, RoadmapIssue } from '@/features/docs/DocsTypes.ts';
import type { LoadOptions } from '@/app/prerender/content/ContentTypes.ts';
import { loadSiteData } from '@/app/prerender/content/loadSiteData.ts';

const ISSUE: RoadmapIssue = {
  number: 7,
  title: 'Fake issue title',
  url: 'https://github.com/o/r/issues/7',
  closed: false,
  completed: false,
  labels: ['todo'],
  parent: undefined,
};

const MAIN: DocSource = {
  key: 'main',
  label: 'main',
  route: '/docs',
  repo: 'o/r',
  directory: '',
  files: ['README.md', 'CONTRIBUTING.md'],
  folder: 'docs',
  order: ['README.md', 'docs/', 'CONTRIBUTING.md', 'roadmap'],
  roadmap: 'roadmap',
};

const TEMPLATE: DocSource = {
  key: 'tpl',
  label: 'tpl',
  route: '/templates',
  repo: 'o/r',
  directory: 'templates/tpl',
  files: ['README.md'],
};

function fixtureRoot(): string {
  const root = mkdtempSync(join(tmpdir(), 'load-content-'));
  mkdirSync(join(root, 'docs'), { recursive: true });
  mkdirSync(join(root, 'templates/tpl'), { recursive: true });
  writeFileSync(join(root, 'README.md'), '# Main title\n\nHello');
  writeFileSync(join(root, 'CONTRIBUTING.md'), 'no heading here');
  writeFileSync(join(root, 'docs/guide.md'), '# The guide\n');
  writeFileSync(join(root, 'templates/tpl/README.md'), '# Template');
  return root;
}

function options(rootDir: string, sources: DocSource[]): LoadOptions {
  return {
    rootDir,
    sources,
    issuesOf: async () => [ISSUE],
    lastModifiedOf: (file) => `date:${file}`,
    isTracked: () => true,
  };
}

describe('loadSiteData', () => {
  it('orders the entries by source order and uses the real titles', async () => {
    const content = await loadSiteData(options(fixtureRoot(), [MAIN, TEMPLATE]));
    expect(content.entries).toStrictEqual([
      { sourceKey: 'main', path: 'README.md', title: 'Main title' },
      { sourceKey: 'main', path: 'docs/guide.md', title: 'The guide' },
      { sourceKey: 'main', path: 'CONTRIBUTING.md', title: 'Contributing' },
      { sourceKey: 'main', path: 'roadmap', title: 'Roadmap' },
      { sourceKey: 'tpl', path: 'README.md', title: 'Template' },
    ]);
  });

  it('builds the roadmap page from the issues, without a date', async () => {
    const content = await loadSiteData(options(fixtureRoot(), [MAIN]));
    const roadmap = content.pages.find((page) => page.path === 'roadmap');
    expect(roadmap?.markdown).toContain('Fake issue title');
    expect(roadmap?.lastModified).toBeUndefined();
  });

  it('passes the repository file to lastModifiedOf', async () => {
    const content = await loadSiteData(options(fixtureRoot(), [TEMPLATE]));
    expect(content.pages[0]?.lastModified).toBe('date:templates/tpl/README.md');
  });

  it('rejects when a declared folder is absent', async () => {
    const source = { ...TEMPLATE, folder: 'docs' };
    await expect(loadSiteData(options(fixtureRoot(), [source]))).rejects.toThrow(
      'templates/tpl/docs',
    );
  });

  it('rejects naming the declared file that is missing', async () => {
    const root = fixtureRoot();
    const source = { ...TEMPLATE, files: ['README.md', 'GONE.md'] };
    await expect(loadSiteData(options(root, [source]))).rejects.toThrow('templates/tpl/GONE.md');
  });
});
