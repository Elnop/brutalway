import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

type DocRoute = SiteRoute & { sourceKey: string; docPath: string };

function isDocRoute(route: SiteRoute): route is DocRoute {
  return route.kind === 'docs' && route.sourceKey !== undefined && route.docPath !== undefined;
}

function targetOf(route: SiteRoute): string {
  return route.canonicalPath ?? route.urlPath;
}

function movedEntries(content: SiteContent, docRoutes: DocRoute[]): Record<string, string> {
  const entries: Record<string, string> = {};
  for (const source of content.sources) {
    for (const [from, to] of Object.entries(source.moved ?? {})) {
      const destination = docRoutes.find(
        (route) => route.sourceKey === source.key && route.docPath === to,
      );
      if (destination !== undefined) {
        entries[`#${source.route}/${source.key}/${from}`] = targetOf(destination);
      }
    }
  }
  return entries;
}

function pageEntries(content: SiteContent, docRoutes: DocRoute[]): Record<string, string> {
  const entries: Record<string, string> = {};
  for (const route of docRoutes) {
    const source = content.sources.find((candidate) => candidate.key === route.sourceKey);
    if (source === undefined) throw new Error(`Unknown source: ${route.sourceKey}`);
    entries[`#${source.route}/${source.key}/${route.docPath}`] = targetOf(route);
  }
  return entries;
}

export function legacyPageEntries(
  content: SiteContent,
  routes: SiteRoute[],
): Record<string, string> {
  const docRoutes = routes.filter((route) => isDocRoute(route));
  return { ...movedEntries(content, docRoutes), ...pageEntries(content, docRoutes) };
}
