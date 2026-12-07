import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import { legacyPageEntries } from '@/app/prerender/legacy/legacyPageEntries.ts';
import { legacyRootEntries } from '@/app/prerender/legacy/legacyRootEntries.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

export function legacyRedirectTable(
  content: SiteContent,
  routes: SiteRoute[],
): Record<string, string> {
  const graph = routes.find((route) => route.kind === 'graph');
  return {
    ...legacyRootEntries(content, routes),
    ...legacyPageEntries(content, routes),
    ...(graph === undefined ? {} : { '#/graph': graph.urlPath }),
  };
}
