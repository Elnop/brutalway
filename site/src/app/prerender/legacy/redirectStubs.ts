import { docHref } from '@/features/docs/lib/docsUrls.ts';
import { sectionHomeRoute } from '@/features/seo/lib/sectionHomeRoute.ts';
import { redirectPage } from '@/features/seo/lib/redirectPage.ts';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import { legacyRedirectTable } from '@/app/prerender/legacy/legacyRedirectTable.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

type RedirectStub = {
  urlPath: string;
  html: string;
};

export function redirectStubs(content: SiteContent, routes: SiteRoute[]): RedirectStub[] {
  const table = legacyRedirectTable(content, routes);
  const pageUrls = new Set(routes.map((route) => route.urlPath));
  const sectionRoots = [...new Set(content.sources.map((source) => source.route))].map((route) => ({
    urlPath: `${route}/`,
    target: sectionHomeRoute(route, pageUrls),
  }));
  const sourceRoots = content.sources.map((source) => ({
    urlPath: `${source.route}/${source.key}/`,
    target: table[`#${source.route}/${source.key}`],
  }));
  const movedPaths = content.sources.flatMap((source) =>
    Object.keys(source.moved ?? {}).map((from) => ({
      urlPath: docHref(source, from),
      target: table[`#${source.route}/${source.key}/${from}`],
    })),
  );
  return [...sectionRoots, ...sourceRoots, ...movedPaths].flatMap(({ urlPath, target }) =>
    target === undefined || pageUrls.has(urlPath) ? [] : [{ urlPath, html: redirectPage(target) }],
  );
}
