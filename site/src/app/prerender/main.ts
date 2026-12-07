import { resolve } from 'node:path';
import process from 'node:process';
import { DOC_SOURCES } from '@/features/docs/configs/DocsConfig.ts';
import { gitLastModified } from '@/app/prerender/content/gitLastModified.ts';
import { fetchIssues, issuesTimeout } from '@/app/prerender/content/issuesClient.ts';
import { loadSiteData } from '@/app/prerender/content/loadSiteData.ts';
import { listRoutes } from '@/app/prerender/routes/listRoutes.ts';

const rootDir = resolve(process.cwd(), '..');
const offline = process.env['ROADMAP_OFFLINE'] === '1';

const content = await loadSiteData({
  rootDir,
  sources: DOC_SOURCES,
  issuesOf: async (repo) =>
    offline ? [] : fetchIssues(repo, process.env['GITHUB_TOKEN'], issuesTimeout()),
  lastModifiedOf: (repositoryFile) => gitLastModified(rootDir, repositoryFile),
});

process.stdout.write(`Prerender: ${String(listRoutes(content).length)} pages\n`);
