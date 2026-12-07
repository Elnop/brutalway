import { fillTemplate } from '@/features/seo/lib/fillTemplate.ts';
import { serializePageData } from '@/features/seo/lib/serializePageData.ts';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import { docsPageDataOf } from '@/app/prerender/render/docsPageDataOf.ts';
import { headOf } from '@/app/prerender/render/headOf.ts';
import { renderPage } from '@/app/prerender/render/renderPage.tsx';
import { listRoutes } from '@/app/prerender/routes/listRoutes.ts';

function withTrailingSlash(pathname: string): string {
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

export async function devPageHtml(
  content: SiteContent,
  template: string,
  pathname: string,
): Promise<string | undefined> {
  const urlPath = withTrailingSlash(pathname);
  const route = listRoutes(content).find(
    (candidate) => candidate.kind === 'docs' && candidate.urlPath === urlPath,
  );
  if (route === undefined) return undefined;
  const docs = docsPageDataOf(content, route);
  return fillTemplate(template, {
    head: headOf(content, route),
    app: await renderPage({ pathname: route.urlPath, docs }),
    pageData: serializePageData(docs),
    legacyScript: '',
  });
}
