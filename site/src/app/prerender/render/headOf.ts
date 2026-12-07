import { pageMeta } from '@/features/seo/lib/pageMeta.ts';
import { renderHead } from '@/features/seo/lib/renderHead.ts';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import { pageOfRoute } from '@/app/prerender/content/pageOfRoute.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

export function headOf(content: SiteContent, route: SiteRoute): string {
  const page = route.kind === 'docs' ? pageOfRoute(content, route) : undefined;
  const source = content.sources.find((candidate) => candidate.key === route.sourceKey);
  return renderHead(pageMeta(route, page, source?.label));
}
