import type { MetaRoute } from '@/features/seo/types/PageMetaTypes.ts';

export function fileNameOf(route: MetaRoute): string {
  return decodeURIComponent(route.urlPath.split('/').filter(Boolean).at(-1) ?? '');
}
