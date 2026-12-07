import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

export function legacyRootEntries(
  content: SiteContent,
  routes: SiteRoute[],
): Record<string, string> {
  const entries: Record<string, string> = {};
  for (const route of routes) {
    const source = content.sources.find((candidate) => candidate.key === route.sourceKey);
    if (route.kind === 'docs' && source !== undefined) {
      const target = route.canonicalPath ?? route.urlPath;
      entries[`#${source.route}`] ??= target;
      entries[`#${source.route}/${source.key}`] ??= target;
    }
  }
  return entries;
}
