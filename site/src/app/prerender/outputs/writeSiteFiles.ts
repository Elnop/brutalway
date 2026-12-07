import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { llmsFullTxt } from '@/features/seo/lib/llmsFullTxt.ts';
import { llmsTxt } from '@/features/seo/lib/llmsTxt.ts';
import { rawMarkdownPath } from '@/features/seo/lib/rawMarkdownPath.ts';
import { robotsTxt } from '@/features/seo/lib/robotsTxt.ts';
import { sitemapXml } from '@/features/seo/lib/sitemapXml.ts';
import type { SitemapEntry } from '@/features/seo/types/LlmsTypes.ts';
import type { ContentPage, SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import { llmsPagesOf } from '@/app/prerender/outputs/llmsPagesOf.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

function pageOfRoute(content: SiteContent, route: SiteRoute): ContentPage | undefined {
  return content.pages.find(
    (candidate) => candidate.sourceKey === route.sourceKey && candidate.path === route.docPath,
  );
}

function sitemapEntries(content: SiteContent, routes: SiteRoute[]): SitemapEntry[] {
  return routes
    .filter((route) => route.canonicalPath === undefined)
    .map((route) => ({
      urlPath: route.urlPath,
      lastModified: pageOfRoute(content, route)?.lastModified,
    }));
}

async function writeInto(directory: string, file: string, text: string): Promise<void> {
  const target = join(directory, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, text);
}

async function writeRawCopies(
  directory: string,
  content: SiteContent,
  routes: SiteRoute[],
): Promise<void> {
  const canonicalDocs = routes.filter(
    (route) => route.kind === 'docs' && route.canonicalPath === undefined,
  );
  await Promise.all(
    canonicalDocs.map((route) => {
      const markdown = pageOfRoute(content, route)?.markdown ?? '';
      return writeInto(directory, decodeURIComponent(rawMarkdownPath(route.urlPath)), markdown);
    }),
  );
}

export async function writeSiteFiles(
  distDirectory: string,
  content: SiteContent,
  routes: SiteRoute[],
): Promise<void> {
  const llmsPages = llmsPagesOf(content, routes);
  await Promise.all([
    writeInto(distDirectory, 'robots.txt', robotsTxt()),
    writeInto(distDirectory, 'sitemap.xml', sitemapXml(sitemapEntries(content, routes))),
    writeInto(distDirectory, 'llms.txt', llmsTxt(llmsPages)),
    writeInto(distDirectory, 'llms-full.txt', llmsFullTxt(llmsPages)),
    writeRawCopies(distDirectory, content, routes),
  ]);
}
