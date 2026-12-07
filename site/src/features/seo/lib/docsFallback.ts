import { fileNameOf } from '@/features/seo/lib/fileNameOf.ts';
import type { MetaPage, MetaRoute } from '@/features/seo/types/PageMetaTypes.ts';

export function docsFallback(route: MetaRoute, page: MetaPage, sourceLabel: string): string {
  if (fileNameOf(route).toLowerCase() === 'changelog') return `Release notes for ${sourceLabel}.`;
  return `${page.title} — ${sourceLabel} documentation.`;
}
