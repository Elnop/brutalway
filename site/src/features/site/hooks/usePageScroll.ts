import { useEffect } from 'react';
import type { SitePage } from '@/features/site/SiteTypes.ts';

export function usePageScroll(page: SitePage, hash: string): void {
  useEffect(() => {
    if (page === 'graph-form' || page === 'graph-view') window.scrollTo(0, 0);
  }, [page]);
  useEffect(() => {
    if (page !== 'landing') return;
    if (hash.length <= 1) {
      window.scrollTo(0, 0);
      return;
    }
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, page]);
}
