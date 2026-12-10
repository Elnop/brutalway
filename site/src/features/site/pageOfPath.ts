import type { SitePage } from '@/features/site/SiteTypes.ts';
import { graphScreenOfSearch } from '@/shared/features/graph-route/lib/graphScreenOfSearch.ts';
import { GRAPH_ROUTE, PAGE_ROUTES } from '@/shared/features/links/LinksConfig.ts';

function isUnder(pathname: string, route: string): boolean {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function pageOfPath(pathname: string, search: string): SitePage {
  if (pathname === '/') return 'landing';
  if (pathname === GRAPH_ROUTE) {
    return graphScreenOfSearch(search) === 'form' ? 'graph-form' : 'graph-view';
  }
  return PAGE_ROUTES.some((route) => isUnder(pathname, route)) ? 'docs' : 'not-found';
}
