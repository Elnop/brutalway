import { fileNameOf } from '@/features/seo/lib/fileNameOf.ts';
import { SITE_NAME } from '@/features/seo/SeoConfig.ts';
import type { MetaPage, MetaRoute } from '@/features/seo/types/PageMetaTypes.ts';

function distinctIgnoringCase(segments: string[]): string[] {
  const seen = new Set<string>();
  return segments.filter((segment) => {
    const key = segment.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function docsTitle(route: MetaRoute, page: MetaPage, sourceLabel: string): string {
  const segments = distinctIgnoringCase([page.title, sourceLabel, SITE_NAME]);
  if (segments.length > 1) return segments.join(' · ');
  return `${fileNameOf(route)} · ${SITE_NAME}`;
}
