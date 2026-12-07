import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pageMeta } from '@/features/seo/lib/pageMeta.ts';
import { renderHead } from '@/features/seo/lib/renderHead.ts';
import { fillTemplate } from '@/features/seo/lib/fillTemplate.ts';
import { serializePageData } from '@/features/seo/lib/serializePageData.ts';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import { pageOfRoute } from '@/app/prerender/content/pageOfRoute.ts';
import { docsPageDataOf } from '@/app/prerender/render/docsPageDataOf.ts';
import { renderPage } from '@/app/prerender/render/renderPage.tsx';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

const CONCURRENCY = 8;

function pageFile(distDirectory: string, route: SiteRoute): string {
  return join(distDirectory, decodeURIComponent(route.urlPath), 'index.html');
}

function headOf(content: SiteContent, route: SiteRoute): string {
  const page = route.kind === 'docs' ? pageOfRoute(content, route) : undefined;
  const source = content.sources.find((candidate) => candidate.key === route.sourceKey);
  return renderHead(pageMeta(route, page, source?.label));
}

async function writePage(
  distDirectory: string,
  route: SiteRoute,
  content: SiteContent,
  template: string,
): Promise<void> {
  const docs = docsPageDataOf(content, route);
  const app = await renderPage({ pathname: route.urlPath, docs });
  const file = pageFile(distDirectory, route);
  await mkdir(dirname(file), { recursive: true });
  const head = headOf(content, route);
  await writeFile(file, fillTemplate(template, { head, app, pageData: serializePageData(docs) }));
}

export async function writePages(
  distDirectory: string,
  routes: SiteRoute[],
  content: SiteContent,
  template: string,
): Promise<void> {
  for (let start = 0; start < routes.length; start += CONCURRENCY) {
    const batch = routes.slice(start, start + CONCURRENCY);
    await Promise.all(batch.map((route) => writePage(distDirectory, route, content, template)));
  }
}
