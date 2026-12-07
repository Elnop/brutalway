import type { ContentPage, SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

export function pageOfRoute(content: SiteContent, route: SiteRoute): ContentPage {
  const page = content.pages.find(
    (candidate) => candidate.sourceKey === route.sourceKey && candidate.path === route.docPath,
  );
  if (page === undefined) throw new Error(`No content for ${route.urlPath}`);
  return page;
}
