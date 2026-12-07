import { docHref } from '@/features/docs/lib/docsUrls.ts';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

function encodedPath(href: string): string {
  return href.split('/').map(encodeURIComponent).join('/');
}

function docRoutes(content: SiteContent): SiteRoute[] {
  return content.pages.flatMap((page) => {
    const source = content.sources.find((candidate) => candidate.key === page.sourceKey);
    if (source === undefined) throw new Error(`Unknown source: ${page.sourceKey}`);
    return [
      {
        urlPath: encodedPath(docHref(source, page.path)),
        kind: 'docs' as const,
        sourceKey: page.sourceKey,
        path: page.path,
      },
    ];
  });
}

function assertUnique(routes: SiteRoute[]): void {
  const seen = new Set<string>();
  for (const { urlPath } of routes) {
    if (seen.has(urlPath)) throw new Error(`Two pages share the URL ${urlPath}`);
    seen.add(urlPath);
  }
}

export function listRoutes(content: SiteContent): SiteRoute[] {
  const routes: SiteRoute[] = [
    { urlPath: '/', kind: 'landing' },
    { urlPath: '/graph/', kind: 'graph' },
    ...docRoutes(content),
  ];
  assertUnique(routes);
  return routes;
}
