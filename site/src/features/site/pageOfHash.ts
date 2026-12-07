import type { SitePage } from '@/features/site/SiteTypes.ts';
import { GRAPH_ROUTE, PAGE_ROUTES } from '@/shared/links/LinksConfig.ts';

export function pageOfHash(hash: string): SitePage {
  if (hash.startsWith(GRAPH_ROUTE)) return 'graph';
  return PAGE_ROUTES.some((route) => hash.startsWith(route)) ? 'docs' : 'landing';
}
