import { resolve } from 'node:path';
import process from 'node:process';
import { DOC_SOURCES } from '@/features/docs/configs/DocsConfig.ts';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import { gitLastModified } from '@/app/prerender/content/gitLastModified.ts';
import { gitTrackedFiles } from '@/app/prerender/content/gitTrackedFiles.ts';
import { fetchIssues, issuesTimeout } from '@/app/prerender/content/issuesClient.ts';
import { loadSiteData } from '@/app/prerender/content/loadSiteData.ts';

export function loadRepositorySite(offline: boolean): Promise<SiteContent> {
  const rootDir = resolve(process.cwd(), '..');
  return loadSiteData({
    rootDir,
    sources: DOC_SOURCES,
    issuesOf: async (repo) =>
      offline ? [] : fetchIssues(repo, process.env['GITHUB_TOKEN'], issuesTimeout()),
    isTracked: gitTrackedFiles(rootDir),
    lastModifiedOf: (repositoryFile) => gitLastModified(rootDir, repositoryFile),
  });
}
