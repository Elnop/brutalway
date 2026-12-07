import { useEffect } from 'react';
import { pageOfHash } from '@/features/site/pageOfHash.ts';
import type { SitePage } from '@/features/site/SiteTypes.ts';
import { useHash } from '@/shared/hash/useHash.ts';

export function useHashRoute(): { page: SitePage; hash: string } {
  const hash = useHash();
  const page = pageOfHash(hash);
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
  return { page, hash };
}
