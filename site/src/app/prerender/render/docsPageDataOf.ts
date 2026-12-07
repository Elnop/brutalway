import { PACKAGES_INDEX } from '@/features/docs/configs/DocsConfig.ts';
import type { DocsPageData } from '@/features/docs/DocsTypes.ts';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

export function docsPageDataOf(content: SiteContent, route: SiteRoute): DocsPageData | undefined {
  if (route.kind !== 'docs') return undefined;
  const source = content.sources.find((candidate) => candidate.key === route.sourceKey);
  const page = content.pages.find(
    (candidate) => candidate.sourceKey === route.sourceKey && candidate.path === route.docPath,
  );
  if (source === undefined || page === undefined) {
    throw new Error(`No content for ${route.urlPath}`);
  }
  const siblingKeys = new Set(
    content.sources.filter((sibling) => sibling.route === source.route).map(({ key }) => key),
  );
  return {
    markdown: page.markdown,
    entries: content.entries.filter((entry) => siblingKeys.has(entry.sourceKey)),
    categories: source.route === PACKAGES_INDEX.route ? content.categories : [],
  };
}
