import { pageOfPath } from '@/features/site/pageOfPath.ts';
import type { SitePage } from '@/features/site/SiteTypes.ts';
import { usePageScroll } from '@/features/site/hooks/usePageScroll.ts';
import { useLocation } from '@/shared/features/location/useLocation.ts';

export function useSitePage(): { page: SitePage; resetKey: string } {
  const { pathname, search, hash } = useLocation();
  const page = pageOfPath(pathname, search);
  usePageScroll(page, hash);
  return { page, resetKey: `${pathname}${search}` };
}
