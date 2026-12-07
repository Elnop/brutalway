import { pageMeta } from '@/features/seo/lib/pageMeta.ts';
import type { LlmsPage, LlmsSection } from '@/features/seo/types/LlmsTypes.ts';
import type { ContentPage, SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

const SECTION_OF_ROUTE: Record<string, LlmsSection> = {
  docs: 'Docs',
  templates: 'Templates',
  packages: 'Packages',
};

function sectionOf(content: SiteContent, route: SiteRoute, page: ContentPage): LlmsSection {
  const source = content.sources.find((candidate) => candidate.key === route.sourceKey);
  if (page.path === source?.changelog || page.path === source?.roadmap) return 'Optional';
  const root = route.urlPath.split('/')[1] ?? '';
  return SECTION_OF_ROUTE[root] ?? 'Docs';
}

function llmsPageOf(content: SiteContent, route: SiteRoute): LlmsPage | undefined {
  const page = content.pages.find(
    (candidate) => candidate.sourceKey === route.sourceKey && candidate.path === route.docPath,
  );
  const source = content.sources.find((candidate) => candidate.key === route.sourceKey);
  if (page === undefined) return undefined;
  const meta = pageMeta(route, page, source?.label);
  return {
    section: sectionOf(content, route, page),
    urlPath: route.urlPath,
    title: meta.title,
    description: meta.description,
    markdown: page.markdown,
  };
}

export function llmsPagesOf(content: SiteContent, routes: SiteRoute[]): LlmsPage[] {
  return routes
    .filter((route) => route.kind === 'docs' && route.canonicalPath === undefined)
    .flatMap((route) => llmsPageOf(content, route) ?? []);
}
