import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { legacyRedirectScript } from '@/features/seo/lib/legacyRedirectScript.ts';
import { fillTemplate } from '@/features/seo/lib/fillTemplate.ts';
import { serializePageData } from '@/features/seo/lib/serializePageData.ts';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import { legacyRedirectTable } from '@/app/prerender/legacy/legacyRedirectTable.ts';
import { writeRedirectStubs } from '@/app/prerender/legacy/writeRedirectStubs.ts';
import { writeNotFoundPage } from '@/app/prerender/render/writeNotFoundPage.ts';
import { docsPageDataOf } from '@/app/prerender/render/docsPageDataOf.ts';
import { headOf } from '@/app/prerender/render/headOf.ts';
import { renderPage } from '@/app/prerender/render/renderPage.tsx';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

const CONCURRENCY = 8;

function pageFile(distDirectory: string, route: SiteRoute): string {
  return join(distDirectory, decodeURIComponent(route.urlPath), 'index.html');
}

type PageContext = {
  distDirectory: string;
  content: SiteContent;
  template: string;
  legacyScript: string;
};

async function pageHtml(route: SiteRoute, context: PageContext): Promise<string> {
  const { content, template, legacyScript } = context;
  const docs = docsPageDataOf(content, route);
  const app = await renderPage({ pathname: route.urlPath, docs });
  return fillTemplate(template, {
    head: headOf(content, route),
    app,
    pageData: serializePageData(docs),
    legacyScript: route.kind === 'landing' ? legacyScript : '',
  });
}

async function writePage(route: SiteRoute, context: PageContext): Promise<void> {
  const file = pageFile(context.distDirectory, route);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, await pageHtml(route, context));
}

async function writeInBatches(routes: SiteRoute[], context: PageContext): Promise<void> {
  for (let start = 0; start < routes.length; start += CONCURRENCY) {
    const batch = routes.slice(start, start + CONCURRENCY);
    await Promise.all(batch.map((route) => writePage(route, context)));
  }
}

export async function writePages(
  distDirectory: string,
  routes: SiteRoute[],
  content: SiteContent,
  template: string,
): Promise<void> {
  const legacyScript = legacyRedirectScript(legacyRedirectTable(content, routes));
  await writeInBatches(routes, { distDirectory, content, template, legacyScript });
  await writeNotFoundPage(distDirectory, template);
  await writeRedirectStubs(distDirectory, content, routes);
}
