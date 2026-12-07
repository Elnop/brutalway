import { LEAST_PREFERRED_ROUTE } from '@/features/docs/configs/DocsConfig.ts';
import { repositoryPath } from '@/features/docs/lib/githubUrls.ts';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

function fileIdentity(content: SiteContent, route: SiteRoute): string {
  const source = content.sources.find((candidate) => candidate.key === route.sourceKey);
  if (source === undefined || route.docPath === undefined) return route.urlPath;
  return `${source.repo}:${repositoryPath(source, route.docPath)}`;
}

function routePreference(content: SiteContent, route: SiteRoute): number {
  const source = content.sources.find((candidate) => candidate.key === route.sourceKey);
  return source?.route === LEAST_PREFERRED_ROUTE ? 1 : 0;
}

export function withCanonicalPaths(content: SiteContent, routes: SiteRoute[]): SiteRoute[] {
  const preferredByFile = new Map<string, SiteRoute>();
  for (const route of routes) {
    const identity = fileIdentity(content, route);
    const current = preferredByFile.get(identity);
    if (
      current === undefined ||
      routePreference(content, route) < routePreference(content, current)
    ) {
      preferredByFile.set(identity, route);
    }
  }
  return routes.map((route) => {
    const preferred = preferredByFile.get(fileIdentity(content, route));
    return preferred === undefined || preferred === route
      ? route
      : { ...route, canonicalPath: preferred.urlPath };
  });
}
