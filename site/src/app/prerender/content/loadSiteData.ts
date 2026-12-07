import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { DocSource } from '@/features/docs/DocsTypes.ts';
import { PACKAGES_INDEX } from '@/features/docs/configs/DocsConfig.ts';
import { docMainTitle } from '@/features/docs/lib/docHeadings.ts';
import { sourceEntries } from '@/features/docs/lib/sourceEntries.ts';
import { repositoryPath } from '@/features/docs/lib/githubUrls.ts';
import { packageCategories } from '@/features/docs/lib/packageCategories.ts';
import { roadmapMarkdown } from '@/features/docs/lib/roadmapMarkdown.ts';
import type {
  ContentPage,
  LoadOptions,
  SiteContent,
} from '@/app/prerender/content/ContentTypes.ts';
import { listFolderDocs } from '@/app/prerender/content/listFolderDocs.ts';

async function readDoc(options: LoadOptions, source: DocSource, path: string): Promise<string> {
  const file = repositoryPath(source, path);
  return readFile(join(options.rootDir, file), 'utf8').catch((cause: unknown) => {
    const reason = cause instanceof Error ? cause.message : String(cause);
    throw new Error(`Cannot read documentation file ${file}: ${reason}`, { cause });
  });
}

async function pageOf(options: LoadOptions, source: DocSource, path: string, title: string) {
  const isRoadmap = path === source.roadmap;
  const markdown = isRoadmap
    ? roadmapMarkdown(source.repo, await options.issuesOf(source.repo))
    : await readDoc(options, source, path);
  const fixedTitle = isRoadmap || path === source.changelog;
  const page: ContentPage = {
    sourceKey: source.key,
    path,
    markdown,
    title: fixedTitle ? title : (docMainTitle(markdown) ?? title),
    lastModified: isRoadmap ? undefined : options.lastModifiedOf(repositoryPath(source, path)),
  };
  return page;
}

function assertFolderExists(options: LoadOptions, source: DocSource): void {
  if (source.folder === undefined) return;
  const folder = repositoryPath(source, source.folder);
  if (!existsSync(join(options.rootDir, folder))) {
    throw new Error(`Missing documentation folder: ${folder}`);
  }
}

function sourcePages(options: LoadOptions, source: DocSource): Promise<ContentPage[]> {
  assertFolderExists(options, source);
  const entries = sourceEntries(source, listFolderDocs(options.rootDir, source, options.isTracked));
  return Promise.all(entries.map((entry) => pageOf(options, source, entry.path, entry.title)));
}

export async function loadSiteData(options: LoadOptions): Promise<SiteContent> {
  const pages = (
    await Promise.all(options.sources.map((source) => sourcePages(options, source)))
  ).flat();
  const entries = pages.map(({ sourceKey, path, title }) => ({ sourceKey, path, title }));
  const index = pages.find(
    (page) => page.sourceKey === PACKAGES_INDEX.key && page.path === 'README.md',
  );
  return {
    entries,
    pages,
    categories: index === undefined ? [] : packageCategories(index.markdown),
    sources: options.sources,
  };
}
