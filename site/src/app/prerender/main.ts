import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import process from 'node:process';
import { DOC_SOURCES } from '@/features/docs/configs/DocsConfig.ts';
import { gitLastModified } from '@/app/prerender/content/gitLastModified.ts';
import { gitTrackedFiles } from '@/app/prerender/content/gitTrackedFiles.ts';
import { fetchIssues, issuesTimeout } from '@/app/prerender/content/issuesClient.ts';
import { loadSiteData } from '@/app/prerender/content/loadSiteData.ts';
import { writeSiteFiles } from '@/app/prerender/outputs/writeSiteFiles.ts';
import { writePages } from '@/app/prerender/render/writePages.ts';
import { listRoutes } from '@/app/prerender/routes/listRoutes.ts';

const rootDir = resolve(process.cwd(), '..');
const offline = process.env['ROADMAP_OFFLINE'] === '1';

const content = await loadSiteData({
  rootDir,
  sources: DOC_SOURCES,
  issuesOf: async (repo) =>
    offline ? [] : fetchIssues(repo, process.env['GITHUB_TOKEN'], issuesTimeout()),
  isTracked: gitTrackedFiles(rootDir),
  lastModifiedOf: (repositoryFile) => gitLastModified(rootDir, repositoryFile),
});

const distDirectory = resolve(process.cwd(), 'dist');
const template = await readFile(resolve(distDirectory, 'index.html'), 'utf8');
const routes = listRoutes(content);

await writePages(distDirectory, routes, content, template);
await writeSiteFiles(distDirectory, content, routes);

process.stdout.write(`Prerender: ${String(routes.length)} pages\n`);
