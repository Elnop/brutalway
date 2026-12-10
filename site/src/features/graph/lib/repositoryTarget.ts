import { repoOfSearch } from '@/shared/features/graph-route/lib/repoOfSearch.ts';
import { GRAPH_ROUTE } from '@/shared/features/links/LinksConfig.ts';

type RepositoryTarget = {
  href: string;
  retry: boolean;
};

export function repositoryTarget(currentSearch: string, url: string): RepositoryTarget {
  const href = `${GRAPH_ROUTE}?repo=${encodeURIComponent(url)}`;
  return { href, retry: repoOfSearch(currentSearch) === url };
}
